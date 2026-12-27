// Luật chơi và phản hồi giả lập cho màn 1 của "Mê Cung Tư Duy — Phá Khóa Socratic".

export const GAME_TITLE = "Mê Cung Tư Duy — Phá Khóa Socratic";
export const LEVEL_TOPIC = "Có nên cấm học sinh dùng điện thoại trong giờ ra chơi?";
export const START_SCORE = 100;
export const HINT_COST = 15;
export const LOCK_COUNT = 3;
const MIN_WORDS = 6;
const LENIENT_MIN_WORDS = 4;
const LENIENT_AFTER_TRIES = 2;

export type LockStage = {
  name: string;
  skill: string;
  question: string;
  keywords: readonly string[];
  pushbacks: readonly string[];
  hints: readonly string[];
  praise: string;
};

export const STAGES: readonly LockStage[] = [
  {
    name: "Ổ 1",
    skill: "Nêu quan điểm & lý do",
    question:
      "Bạn nghiêng về phía nào: nên cấm hay không nên cấm? Hãy nêu rõ quan điểm và ít nhất một lý do vì sao bạn nghĩ vậy.",
    keywords: ["vì", "bởi", "do", "nên", "để", "giúp", "khiến", "làm cho", "lý do", "tại"],
    pushbacks: [
      "Mình mới nghe được kết luận thôi. Điều gì khiến bạn tin như vậy? Hãy thử viết: “Mình nghĩ… vì…”.",
      "Nếu một bạn hỏi “Sao cậu chắc thế?”, bạn sẽ đưa ra lý do nào để thuyết phục bạn ấy?",
      "Lý do của bạn dựa trên điều bạn từng thấy ở trường, hay chỉ là cảm giác? Kể rõ hơn một chút nhé.",
    ],
    hints: [
      "Hãy nghĩ xem giờ ra chơi dùng để làm gì: nghỉ ngơi, vận động hay trò chuyện? Điện thoại giúp hay cản trở điều đó?",
      "Thử mẫu câu: “Mình cho rằng nên/không nên cấm, vì điện thoại khiến…”.",
    ],
    praise: "Tách! Ổ 1 đã mở. Bạn có quan điểm rõ ràng và có lý do đi kèm.",
  },
  {
    name: "Ổ 2",
    skill: "Nhìn từ phía ngược lại",
    question:
      "Giờ hãy đổi vai: một người KHÔNG đồng ý với bạn sẽ nói gì? Lập luận mạnh nhất của họ là gì?",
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
    ],
    pushbacks: [
      "Câu này vẫn là góc nhìn của chính bạn. Thử đặt mình vào vị trí người phản đối: “Nhưng họ có thể nói rằng…”.",
      "Liệu có ai bị thiệt nếu làm theo ý bạn không? Họ sẽ phàn nàn điều gì?",
      "Một thầy cô hoặc phụ huynh nghĩ khác bạn sẽ đưa ra bằng chứng nào?",
    ],
    hints: [
      "Nghĩ tới những người liên quan: học sinh cần gọi cho bố mẹ, thầy cô lo học sinh ít vận động, phụ huynh lo con nghiện game.",
      "Thử mẫu câu: “Tuy nhiên, một số người có thể cho rằng…”.",
    ],
    praise: "Tách! Ổ 2 đã mở. Bạn dám nhìn vấn đề từ phía đối diện rồi đấy.",
  },
  {
    name: "Ổ 3",
    skill: "Kết luận cân bằng",
    question:
      "Sau khi cân nhắc cả hai phía, bạn đề xuất giải pháp gì cho trường mình? Điều kiện nào để giải pháp đó công bằng với mọi người?",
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
    ],
    pushbacks: [
      "Bạn vừa nhắc lại ý cũ. Nếu bạn là hiệu trưởng, bạn sẽ ra quy định cụ thể thế nào?",
      "Giải pháp của bạn có giữ được điểm tốt của cả hai phía không? Thử nêu một điều kiện hoặc giới hạn.",
      "Làm sao để biết giải pháp đó hiệu quả? Hãy nói rõ ai làm gì, lúc nào.",
    ],
    hints: [
      "Không nhất thiết phải chọn “cấm hẳn” hay “thả hẳn”. Có thể giới hạn theo thời gian, khu vực hoặc mục đích sử dụng.",
      "Thử mẫu câu: “Mình đề xuất trường nên cho phép… nhưng chỉ khi…”.",
    ],
    praise: "Tách! Ổ 3 đã mở. Bạn đã đi tới một kết luận có cân nhắc.",
  },
];

export const INTRO_MESSAGE =
  "Chào bạn! Mình là Socrates, người giữ cửa mê cung. Mình sẽ không cho đáp án, mình chỉ hỏi vặn lại cho tới khi lập luận của bạn đủ chắc để mở cả 3 ổ khóa.";

export type GameState = {
  score: number;
  unlocked: number;
  /** Số lần trả lời chưa đạt ở ổ khóa hiện tại. */
  tries: number;
  /** Số gợi ý đã dùng ở ổ khóa hiện tại. */
  hintsUsedOnLock: number;
  hintsUsedTotal: number;
};

export const initialState = (): GameState => ({
  score: START_SCORE,
  unlocked: 0,
  tries: 0,
  hintsUsedOnLock: 0,
  hintsUsedTotal: 0,
});

export const isFinished = (state: GameState) => state.unlocked >= LOCK_COUNT;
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

/** Chấm câu trả lời theo luật giả lập: đủ dài và có dấu hiệu lập luận phù hợp với ổ khóa. */
export function isAnswerStrong(answer: string, stage: LockStage, tries: number): boolean {
  const tokens = tokenize(answer);
  if (tries >= LENIENT_AFTER_TRIES) return tokens.length >= LENIENT_MIN_WORDS;
  if (tokens.length < MIN_WORDS) return false;
  const padded = ` ${tokens.join(" ")} `;
  return stage.keywords.some((keyword) => padded.includes(` ${tokenize(keyword).join(" ")} `));
}

export type Turn = { state: GameState; replies: string[]; unlockedNow: boolean };

export function submitAnswer(state: GameState, answer: string): Turn {
  const stage = STAGES[state.unlocked];
  if (!stage) return { state, replies: [], unlockedNow: false };

  if (!isAnswerStrong(answer, stage, state.tries)) {
    const pushback = stage.pushbacks[state.tries % stage.pushbacks.length] ?? stage.question;
    return {
      state: { ...state, tries: state.tries + 1 },
      replies: [pushback],
      unlockedNow: false,
    };
  }

  const next: GameState = { ...state, unlocked: state.unlocked + 1, tries: 0, hintsUsedOnLock: 0 };
  const nextStage = STAGES[next.unlocked];
  const replies = nextStage
    ? [stage.praise, nextStage.question]
    : [stage.praise, "Cả 3 ổ khóa đã mở. Cánh cửa mê cung đang hé ra!"];
  return { state: next, replies, unlockedNow: true };
}

export function requestHint(state: GameState): Turn {
  const stage = STAGES[state.unlocked];
  if (!stage || !canAffordHint(state)) return { state, replies: [], unlockedNow: false };
  const hint = stage.hints[state.hintsUsedOnLock % stage.hints.length] ?? stage.question;
  return {
    state: {
      ...state,
      score: state.score - HINT_COST,
      hintsUsedOnLock: state.hintsUsedOnLock + 1,
      hintsUsedTotal: state.hintsUsedTotal + 1,
    },
    replies: [hint],
    unlockedNow: false,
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
  return { title: "Tập Sự Mê Cung", note: "Lần sau thử tự suy luận lâu hơn trước khi xin gợi ý nhé." };
}
