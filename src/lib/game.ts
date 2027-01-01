// Luật chơi và phản hồi giả lập của "Đấu Trường Tư Duy".
import { topicHint, topicQuestion } from "./topic-guidance";

export const GAME_TITLE = "Đấu Trường Tư Duy";
export const GAME_TAGLINE = "Chơi để nghĩ sâu";
export const MASCOT_NAME = "Cú Soi";
export const START_SCORE = 100;
export const HINT_COST = 15;
export const LEVEL_COUNT = 3;
export const MIN_TOPIC_LENGTH = 5;
export const MAX_TOPIC_LENGTH = 160;
const MIN_WORDS = 6;
const LENIENT_MIN_WORDS = 4;
const LENIENT_AFTER_TRIES = 2;

export type ModeId = "doi-thuong" | "bai-hoc";
export type Mood = "happy" | "thinking" | "surprised" | "cheer";

export type Preset = { label: string; topic: string };

export type Mode = {
  id: ModeId;
  name: string;
  tagline: string;
  description: string;
  tags: readonly string[];
  placeholder: string;
  presets: readonly Preset[];
};

export const MODES: Record<ModeId, Mode> = {
  "doi-thuong": {
    id: "doi-thuong",
    name: "Phá Án Đời Thường",
    tagline: "Tranh luận chuyện quanh ta",
    description: "Vào vai thám tử, mổ xẻ những chuyện gây tranh cãi ở trường, trên mạng và trong các trend.",
    tags: ["Học đường", "Mạng xã hội", "Trend"],
    placeholder: "Ví dụ: Có nên cho học sinh tự chọn chỗ ngồi trong lớp?",
    presets: [
      { label: "Điện thoại ở trường", topic: "Có nên cấm học sinh dùng điện thoại trong giờ ra chơi?" },
      { label: "Áp lực điểm số", topic: "Điểm số cao có phải là thước đo của một học sinh giỏi?" },
      { label: "Làm việc nhóm", topic: "Bạn làm ít trong nhóm có nên nhận cùng điểm với cả nhóm?" },
      { label: "Trí tuệ nhân tạo", topic: "Dùng AI để làm bài tập có phải là gian lận?" },
      { label: "Đu trend", topic: "Có nên đu theo mọi trend trên mạng để không bị lạc lõng?" },
      { label: "Đồng phục", topic: "Học sinh có nên được tự chọn trang phục đến trường?" },
    ],
  },
  "bai-hoc": {
    id: "bai-hoc",
    name: "Giải Mã Bài Học",
    tagline: "Biến câu hỏi khó thành lập luận sắc",
    description: "Chọn một câu hỏi Văn nghị luận, Sử, Địa, GDCD… rồi cùng giải mã từng lớp ý.",
    tags: ["Văn nghị luận", "Sử", "Địa", "GDCD"],
    placeholder: "Ví dụ: Vì sao nói “Học đi đôi với hành”?",
    presets: [
      { label: "Văn nghị luận", topic: "Thất bại có thật sự là mẹ thành công?" },
      { label: "Lịch sử", topic: "Vì sao chiến thắng Điện Biên Phủ 1954 được coi là bước ngoặt lịch sử?" },
      { label: "Địa lí", topic: "Đô thị hóa nhanh mang lại lợi ích hay gánh nặng nhiều hơn cho Việt Nam?" },
      { label: "GDCD", topic: "Tự do ngôn luận trên mạng có nghĩa là muốn nói gì thì nói?" },
      { label: "Văn học", topic: "Chí Phèo đáng thương hay đáng trách?" },
      { label: "Môi trường", topic: "Có nên thay hoàn toàn túi nylon bằng túi giấy?" },
    ],
  },
};

export const MODE_LIST: readonly Mode[] = [MODES["doi-thuong"], MODES["bai-hoc"]];

export type Level = {
  name: string;
  questions: Record<ModeId, string>;
  keywords: readonly string[];
  pushbacks: readonly string[];
  hints: Record<ModeId, readonly string[]>;
  praise: string;
};

export const LEVELS: readonly Level[] = [
  {
    name: "Khởi Động",
    questions: {
      "doi-thuong":
        "Vụ án hôm nay: “{topic}” Thám tử nghiêng về phía nào? Chốt quan điểm kèm ít nhất một lý do, đừng bắt mình đoán nha!",
      "bai-hoc":
        "Đề cần giải mã: “{topic}” Bạn trả lời ngắn gọn thế nào? Nêu luận điểm chính kèm một lý do hoặc dẫn chứng nhé.",
    },
    keywords: ["vì", "bởi", "do", "nên", "để", "giúp", "khiến", "làm cho", "lý do", "tại", "dẫn chứng", "ví dụ", "nhờ"],
    pushbacks: [
      "Ơ kìa, mình mới nghe được kết luận thôi! Điều gì khiến bạn tin như vậy? Thử viết: “Mình nghĩ… vì…”.",
      "Cú mắt to mà vẫn chưa thấy lý do đâu cả. Nếu bạn thân hỏi “Sao chắc thế?”, bạn đáp sao?",
      "Lý do này bạn tận mắt thấy, hay chỉ là linh cảm? Kể rõ hơn một xíu nào.",
    ],
    hints: {
      "doi-thuong": [
        "Nghĩ xem chuyện này ảnh hưởng tới ai nhiều nhất, và họ được gì, mất gì.",
        "Thử mẫu câu: “Mình cho rằng nên/không nên…, vì điều đó khiến…”.",
      ],
      "bai-hoc": [
        "Tìm từ khóa chính trong đề rồi tự hỏi: nó đúng trong trường hợp nào? Có dẫn chứng nào trong bài học không?",
        "Thử mẫu câu: “Theo mình, … vì… Ví dụ như…”.",
      ],
    },
    praise: "Bùm! Qua Level 1. Có quan điểm, có lý do, khởi động thế là nóng máy rồi đó!",
  },
  {
    name: "Đảo Chiều",
    questions: {
      "doi-thuong":
        "Đảo chiều nào! Giờ bạn là luật sư của phe đối lập. Người KHÔNG đồng ý với bạn sẽ tung ra lý lẽ mạnh nhất nào?",
      "bai-hoc":
        "Đảo chiều nào! Nếu một bạn học giỏi phản biện lại câu trả lời của bạn, bạn ấy sẽ nói gì? Hay có góc nhìn nào đề bài chưa nhắc tới?",
    },
    keywords: [
      "nhưng",
      "tuy nhiên",
      "mặt khác",
      "ngược lại",
      "họ",
      "người khác",
      "một số",
      "có thể",
      "nếu",
      "phản đối",
      "cho rằng",
      "sẽ nói",
      "bạn ấy",
      "góc nhìn",
    ],
    pushbacks: [
      "Khoan khoan, đây vẫn là phe của bạn mà! Thử đội mũ phe bên kia: “Nhưng họ có thể nói rằng…”.",
      "Nếu làm theo ý bạn, có ai bị thiệt không? Họ sẽ càm ràm điều gì?",
      "Một thầy cô hoặc phụ huynh nghĩ khác bạn sẽ đưa ra bằng chứng nào?",
    ],
    hints: {
      "doi-thuong": [
        "Điểm danh những người liên quan: học sinh, thầy cô, phụ huynh. Ai có lý do để nghĩ khác bạn?",
        "Thử mẫu câu: “Tuy nhiên, một số người có thể cho rằng…”.",
      ],
      "bai-hoc": [
        "Có trường hợp ngoại lệ nào khiến câu trả lời của bạn không còn đúng không? Thời đó và bây giờ có gì khác?",
        "Thử mẫu câu: “Tuy nhiên, cũng có góc nhìn cho rằng…”.",
      ],
    },
    praise: "Tuyệt cú mèo! Qua Level 2. Dám cãi lại chính mình là đỉnh của chóp rồi.",
  },
  {
    name: "Trùm Cuối",
    questions: {
      "doi-thuong":
        "Trùm Cuối xuất hiện! Nghe cả hai phe rồi, phán quyết cuối cùng của bạn là gì? Kèm một điều kiện để nó công bằng với mọi người nhé.",
      "bai-hoc":
        "Trùm Cuối xuất hiện! Chốt lại thành một kết luận hoàn chỉnh: nên hiểu vấn đề này thế nào cho đúng, và nó liên quan gì tới cuộc sống hôm nay?",
    },
    keywords: [
      "nên",
      "giải pháp",
      "thay vì",
      "đề xuất",
      "quy định",
      "giới hạn",
      "cho phép",
      "chỉ",
      "cân bằng",
      "kết luận",
      "khu vực",
      "thời gian",
      "trừ khi",
      "tóm lại",
      "vì vậy",
      "do đó",
      "bài học",
      "hôm nay",
      "liên quan",
      "điều kiện",
    ],
    pushbacks: [
      "Hú hồn, bạn vừa lặp lại ý cũ! Nếu bạn là người ra quyết định, bạn sẽ chốt cụ thể thế nào?",
      "Phán quyết này có giữ được điểm hay của cả hai phe không? Thử thêm một điều kiện hoặc giới hạn.",
      "Làm sao biết kết luận đó đứng vững? Nói rõ ai làm gì, khi nào.",
    ],
    hints: {
      "doi-thuong": [
        "Không nhất thiết phải chọn “cấm hẳn” hay “thả hẳn”. Thử giới hạn theo thời gian, nơi chốn hoặc mục đích.",
        "Thử mẫu câu: “Mình đề xuất nên… nhưng chỉ khi…”.",
      ],
      "bai-hoc": [
        "Gộp ý ở Level 1 và Level 2 lại: điều gì vẫn đúng, điều gì cần thêm điều kiện? Rồi nối với một chuyện thời nay.",
        "Thử mẫu câu: “Tóm lại, … Vì vậy hôm nay chúng ta nên…”.",
      ],
    },
    praise: "Hạ gục Trùm Cuối! Một kết luận có cân nhắc hẳn hoi, cú phục sát đất.",
  },
];

export const FINAL_LINE = "Cả 3 level đã bị bạn chinh phục. Lên bục nhận huy hiệu thôi!";

export const levelQuestion = (level: Level, mode: ModeId, topic: string) =>
  topic ? topicQuestion(topic, Math.max(0, LEVELS.indexOf(level))) : level.questions[mode];

export function openingLines(mode: ModeId, topic: string): string[] {
  const first = LEVELS[0];
  const hello =
    mode === "doi-thuong"
      ? `Hú hú! Mình là ${MASCOT_NAME}, trợ lý thám tử của bạn. Mình không đưa đáp án đâu, mình chỉ soi lập luận và hỏi vặn lại thôi.`
      : `Hú hú! Mình là ${MASCOT_NAME}, bạn học khó tính nhất lớp. Mình không đọc đáp án đâu, mình chỉ hỏi vặn để bạn tự giải mã.`;
  return first ? [hello, levelQuestion(first, mode, topic)] : [hello];
}

/** Chuẩn hóa đề bài người chơi nhập; trả về null khi đề quá ngắn. */
export function normalizeTopic(raw: string): string | null {
  const topic = raw.replace(/\s+/g, " ").trim().slice(0, MAX_TOPIC_LENGTH);
  return topic.length >= MIN_TOPIC_LENGTH ? topic : null;
}

export type GameState = {
  score: number;
  unlocked: number;
  /** Số lần trả lời chưa đạt ở level hiện tại. */
  tries: number;
  /** Số gợi ý đã dùng ở level hiện tại. */
  hintsUsedOnLevel: number;
  hintsUsedTotal: number;
};

export const initialState = (): GameState => ({
  score: START_SCORE,
  unlocked: 0,
  tries: 0,
  hintsUsedOnLevel: 0,
  hintsUsedTotal: 0,
});

export const isFinished = (state: GameState) => state.unlocked >= LEVEL_COUNT;
export const canAffordHint = (state: GameState) => !isFinished(state) && state.score >= HINT_COST;

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

const tokenize = (text: string) =>
  plain(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** Chấm câu trả lời theo luật giả lập: đủ dài và có dấu hiệu lập luận phù hợp với level. */
export function isAnswerStrong(answer: string, level: Level, tries: number): boolean {
  const tokens = tokenize(answer);
  if (tries >= LENIENT_AFTER_TRIES) return tokens.length >= LENIENT_MIN_WORDS;
  if (tokens.length < MIN_WORDS) return false;
  const padded = ` ${tokens.join(" ")} `;
  return level.keywords.some((keyword) => padded.includes(` ${tokenize(keyword).join(" ")} `));
}

export type Turn = { state: GameState; replies: string[]; unlockedNow: boolean; mood: Mood };

export function submitAnswer(state: GameState, answer: string, mode: ModeId, topic = ""): Turn {
  const level = LEVELS[state.unlocked];
  if (!level) return { state, replies: [], unlockedNow: false, mood: "happy" };

  if (!isAnswerStrong(answer, level, state.tries)) {
    const pushback =
      level.pushbacks[state.tries % level.pushbacks.length] ?? level.questions[mode];
    return {
      state: { ...state, tries: state.tries + 1 },
      replies: [topic ? `Bạn vừa nêu: “${answer.slice(0, 220)}”. ${topicQuestion(topic, state.unlocked)}` : pushback],
      unlockedNow: false,
      mood: "surprised",
    };
  }

  const next: GameState = { ...state, unlocked: state.unlocked + 1, tries: 0, hintsUsedOnLevel: 0 };
  const nextLevel = LEVELS[next.unlocked];
  const replies = nextLevel ? [level.praise, levelQuestion(nextLevel, mode, topic)] : [level.praise, FINAL_LINE];
  return { state: next, replies, unlockedNow: true, mood: "cheer" };
}

export function requestHint(state: GameState, mode: ModeId, topic = "", answer = ""): Turn {
  const level = LEVELS[state.unlocked];
  if (!level || !canAffordHint(state))
    return { state, replies: [], unlockedNow: false, mood: "happy" };
  const hints = level.hints[mode];
  const hint = hints[state.hintsUsedOnLevel % hints.length] ?? level.questions[mode];
  return {
    state: {
      ...state,
      score: state.score - HINT_COST,
      hintsUsedOnLevel: state.hintsUsedOnLevel + 1,
      hintsUsedTotal: state.hintsUsedTotal + 1,
    },
    replies: [topic ? topicHint(topic, state.unlocked, answer) : hint],
    unlockedNow: false,
    mood: "happy",
  };
}

export type Rank = { title: string; note: string };

export function rankFor(score: number): Rank {
  if (score >= 85)
    return { title: "Bậc Thầy Socratic", note: "Bạn gần như tự mình tìm ra mọi lối đi." };
  if (score >= 55)
    return { title: "Nhà Phản Biện Sắc Sảo", note: "Lập luận vững, chỉ cần vài gợi ý nhỏ." };
  if (score >= 25)
    return { title: "Người Tìm Lối", note: "Bạn biết hỏi xin trợ giúp đúng lúc để đi tiếp." };
  return { title: "Tập Sự Đấu Trường", note: "Lần sau thử tự suy luận lâu hơn trước khi xin gợi ý nhé." };
}
