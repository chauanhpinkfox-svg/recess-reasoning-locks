import { getCookie, setCookie, setResponseHeader } from "@tanstack/react-start/server";
import { supabaseAdmin as db } from "@/integrations/supabase/client.server";
import { defaultProfile, parseProfile, buyItem, toggleEquip, addStars, STARS_PER_LEVEL, starsForWin } from "./profile";
import { CHARACTER_IDS } from "./characters";
import { initialState, openingLines, normalizeTopic, isFinished, submitAnswer, requestHint, canAffordHint, LEVELS } from "./game";
import { normalizeCode, ROOM_CODE_PATTERN, sampleRoom, sortRows, type RoomView } from "./classroom";
import { mockReview, titleFor } from "./review";
import { tutor, reviewRun, topicGuidance } from "./tutor.server";
import type { PlayerData, Run, Snapshot, ParsedAction, ChatMessage } from "./game-session";
import type { Json } from "@/integrations/supabase/types";
const COOKIE = "thinking-player-v2";
const encode = (data: PlayerData): NonNullable<Json> => JSON.parse(JSON.stringify(data));
const decode = (raw: Json): PlayerData => {
  const data = JSON.parse(JSON.stringify(raw)) as Partial<PlayerData>;
  return { profile: parseProfile(JSON.stringify(data.profile)), run: data.run ?? null, earned: data.earned ?? 0, games: data.games ?? 0, scoreTotal: data.scoreTotal ?? 0, title: data.title ?? "Tập Sự Đấu Trường" };
};
async function identity(create = false) {
  setResponseHeader("Cache-Control", "no-store");
  let token = getCookie(COOKIE);
  if (!token && create) {
    token = crypto.randomUUID() + crypto.randomUUID();
    setCookie(COOKIE, token, { httpOnly: true, secure: true, sameSite: "none", partitioned: true, path: "/", maxAge: 31536000 });
  }
  if (!token || !/^[a-f0-9-]{72}$/.test(token)) throw new Error("Phiên chơi đã hết. Hãy tải lại trang.");
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)))).map(x => x.toString(16).padStart(2,"0")).join("");
  let { data, error } = await db.from("game_players").select("id,data,version").eq("token_hash", hash).maybeSingle();
  if (error) throw new Error("Chưa tải được hồ sơ. Hãy thử lại.");
  if (!data && create) {
    const result = await db.from("game_players").insert({ token_hash: hash, data: encode({ profile: defaultProfile(), run: null, earned: 0, games: 0, scoreTotal: 0, title: "Tập Sự Đấu Trường" }) }).select("id,data,version").single();
    if (result.error || !result.data) throw new Error("Chưa tạo được hồ sơ.");
    data = result.data;
  }
  if (!data) throw new Error("Không tìm thấy phiên chơi. Hãy tải lại trang.");
  return { ...data, state: decode(data.data) };
}
async function snapshot(state: PlayerData, id: string, notice = ""): Promise<Snapshot> {
  let roomView: RoomView | null = null; let roomOwner = false;
  const room = state.profile.room;
  if (room?.demo) roomView = sampleRoom();
  else if (room) {
    const { data: r, error } = await db.from("class_rooms").select("code,name,challenge_topic,challenge_mode,owner_id").eq("code", room.code).maybeSingle();
    if (error) throw new Error("Chưa tải được lớp. Hãy thử lại.");
    if (r) {
      const { data: rows, error: rankError } = await db.from("game_class_entries").select("name,character,title,stars,games,score_total").eq("room_code", room.code).order("stars", { ascending: false }).order("player_id").limit(50);
      if (rankError) throw new Error("Chưa tải được bảng xếp hạng.");
      roomView = { code: r.code, name: r.name, challenge: r.challenge_topic ? { topic: r.challenge_topic, mode: r.challenge_mode === "bai-hoc" ? "bai-hoc" : "doi-thuong" } : null, rows: sortRows((rows ?? []).map(row => ({ name: row.name, character: CHARACTER_IDS.find(x => x === row.character) ?? "knight", title: row.title, stars: row.stars, games: row.games, average: row.games ? Math.round(row.score_total / row.games) : 0 }))) };
      roomOwner = r.owner_id === id;
    }
  }
  return { ...state, roomView, roomOwner, notice };
}
export async function loadSnapshot() { const player = await identity(true); return snapshot(player.state, player.id); }
const append = (run: Run, from: ChatMessage["from"], texts: string[]) => { for (const text of texts) run.messages.push({ id: run.messages.length + 1, from, text }); run.messages = run.messages.slice(-70); };
async function classEntry(state: PlayerData, id: string) {
  const room = state.profile.room;
  if (!room || room.demo) return;
  const { error } = await db.from("game_class_entries").upsert({ room_code: room.code, player_id: id, name: state.profile.name, character: state.profile.character ?? "knight", title: state.title, stars: state.earned, games: state.games, score_total: state.scoreTotal }, { onConflict: "room_code,player_id" });
  if (error) throw new Error("Chưa cập nhật được thành tích lớp. Hãy tải lại để thử lại.");
}
export async function act(input: ParsedAction) {
  const player = await identity(); let state = player.state; let notice = "";
  // Compare-and-swap reserves this version; a second tab cannot double-spend or double-award.
  const { data: lock, error: lockError } = await db.from("game_players").update({ version: player.version + 1 }).eq("id", player.id).eq("version", player.version).select("id").maybeSingle();
  if (lockError || !lock) throw new Error("Hồ sơ vừa thay đổi ở nơi khác. Hãy tải lại trước khi tiếp tục.");
  switch (input.action) {
    case "character": {
      const character = CHARACTER_IDS.find(id => id === input.value);
      if (!character || !input.name.trim()) throw new Error("Chọn nhân vật và nhập tên gọi của bạn.");
      if (state.profile.room && !state.profile.room.demo && state.profile.name !== input.name.trim()) throw new Error("Rời lớp trước khi đổi tên gọi.");
      state.profile = { ...state.profile, character, name: input.name.trim() }; break;
    }
    case "buy": {
      const result = buyItem(state.profile, input.value);
      if (!result.ok) throw new Error(result.reason === "poor" ? "Bạn chưa đủ Sao Lý Lẽ. Vượt level để kiếm thêm nhé!" : "Vật phẩm đã có hoặc không tồn tại.");
      state.profile = result.profile; notice = "Đã mua và trang bị!"; break;
    }
    case "equip": state.profile = toggleEquip(state.profile, input.value); break;
    case "start": {
      const topic = normalizeTopic(input.value);
      if (!topic || !state.profile.character) throw new Error("Chọn nhân vật và nhập đề ít nhất 5 ký tự.");
      const response = await topicGuidance({ topic, mode: input.mode, level: 0, kind: "opening", answers: [], recentQuestions: [] });
      state.run = { id: crypto.randomUUID(), mode: input.mode, topic, game: initialState(), messages: [openingLines(input.mode, topic)[0] ?? "Hú hú!", ...response.replies].map((text, i) => ({ id: i+1, from: "bot", text })), answers: [], review: null, ai: response.ai, awarded: 0 };
      if (!response.ai) notice = "AI hiện chưa khả dụng. Câu hỏi này là bản dự phòng theo đề.";
      break;
    }
    case "hint": {
      const run = state.run;
      if (!run || !canAffordHint(run.game)) throw new Error("Không thể xin thêm gợi ý.");
      const turn = requestHint(run.game, run.mode, run.topic, run.answers.at(-1));
      const response = await topicGuidance({ topic: run.topic, mode: run.mode, level: run.game.unlocked, kind: "hint", answers: run.answers.slice(-30), recentQuestions: run.messages.filter(message => message.from !== "player").slice(-6).map(message => message.text.slice(0, 1000)) });
      run.game = turn.state; run.ai = response.ai; append(run,"hint",response.replies);
      if (!response.ai) notice = "AI hiện chưa khả dụng. Gợi ý này là bản dự phòng theo đề.";
      break;
    }
    case "answer": case "chip": {
      const run = state.run;
      if (!run || isFinished(run.game) || run.answers.length >= 30) throw new Error("Ván đã kết thúc hoặc đạt 30 lượt. Hãy bắt đầu ván mới.");
      const answer = input.value.trim();
      if (!answer) throw new Error("Nhập câu trả lời trước nhé.");
      append(run, "player", [answer]);
      const response = await tutor(run, answer, input.action);
      run.ai = response.ai;
      let passed = false;
      if (response.result) {
        passed = input.action === "answer" && response.result.passed;
        append(run,"bot",[response.result.opposite,response.result.situation,response.result.question].filter(Boolean));
      } else {
        const turn = submitAnswer(run.game, answer, run.mode, run.topic);
        passed = input.action === "answer" && turn.unlockedNow;
        append(run,"bot",turn.replies);
        notice = "AI hiện chưa khả dụng. Lượt này dùng phản hồi giả lập; chấm theo dấu hiệu lập luận, không kiểm chứng nội dung.";
      }
      if (input.action === "answer") run.answers.push(answer);
      if (passed) {
        run.game = { ...run.game, unlocked: run.game.unlocked + 1, tries: 0, hintsUsedOnLevel: 0 };
        state.profile = addStars(state.profile, STARS_PER_LEVEL); state.earned += STARS_PER_LEVEL; run.awarded += STARS_PER_LEVEL;
        if (response.result) append(run,"bot",[LEVELS[run.game.unlocked - 1]?.praise ?? "Qua level!"]);
        if (isFinished(run.game)) {
          const bonus = starsForWin(run.game.score); state.profile = addStars(state.profile, bonus); state.earned += bonus; run.awarded += bonus;
          const review = await reviewRun(run); run.review = review ?? mockReview(run.answers,run.game.score);
          if (!review) { run.ai = false; notice = "Nhận xét cuối ván đang dùng bản giả lập."; }
          state.title = titleFor(run.review.style); state.games += 1; state.scoreTotal += run.game.score;
        }
      } else if (input.action === "answer") run.game.tries += 1;
      break;
    }
    case "create-room": {
      if (!state.profile.character || !state.profile.name) throw new Error("Chọn nhân vật và tên gọi trước.");
      const name = input.value.trim(); if (!name) throw new Error("Nhập tên lớp.");
      const code = crypto.randomUUID().replaceAll("-", "").slice(0,6).toUpperCase();
      const { error } = await db.from("class_rooms").insert({ code, name: name.slice(0,60), owner_id: player.id });
      if (error) throw new Error("Chưa tạo được lớp. Hãy thử lại.");
      state.profile.room = { code, name, demo: false }; break;
    }
    case "join-room": {
      if (!state.profile.character || !state.profile.name) throw new Error("Chọn nhân vật và tên gọi trước.");
      const code = normalizeCode(input.value); if (!ROOM_CODE_PATTERN.test(code)) throw new Error("Mã lớp cần 6 chữ hoặc số.");
      if (code === "DEMO01") { state.profile.room = { code, name: "Lớp 9A1 (mẫu)", demo: true }; break; }
      const { data: room, error } = await db.from("class_rooms").select("code,name").eq("code",code).maybeSingle();
      if (error || !room) throw new Error("Không tìm thấy mã lớp này.");
      state.profile.room = { code, name: room.name, demo: false }; break;
    }
    case "leave-room": {
      if (state.profile.room && !state.profile.room.demo) {
        const { error } = await db.from("game_class_entries").delete().eq("player_id",player.id).eq("room_code",state.profile.room.code);
        if (error) throw new Error("Chưa rời được lớp.");
      }
      state.profile.room = null; break;
    }
    case "challenge": {
      const room = state.profile.room; const topic = normalizeTopic(input.value);
      if (!room || room.demo || !topic) throw new Error("Chọn lớp thật và nhập đề thử thách.");
      const { data, error } = await db.from("class_rooms").update({ challenge_topic: topic, challenge_mode: input.mode }).eq("code",room.code).eq("owner_id",player.id).select("code").maybeSingle();
      if (error || !data) throw new Error("Chỉ người tạo lớp được chia sẻ thử thách."); break;
    }
  }
  const { error } = await db.from("game_players").update({ data: encode(state) }).eq("id",player.id).eq("version",player.version+1);
  if (error) throw new Error("Chưa lưu được tiến độ. Hãy tải lại để kiểm tra.");
  await classEntry(state,player.id);
  return snapshot(state,player.id,notice);
}
