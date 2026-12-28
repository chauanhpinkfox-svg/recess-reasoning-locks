// Chấm cách lập luận cuối ván: kiểu dữ liệu chung, danh hiệu và bản chấm giả lập khi không có AI.
export type Style = "logic" | "empathy" | "evidence" | "creative";
export const STYLES = ["logic", "empathy", "evidence", "creative"] as const;

export type Career = { field: string; reason: string };

export type Review = {
  /** Thang 0-10. */
  sharpness: number;
  evidence: number;
  reversal: number;
  style: Style;
  comment: string;
  careers: Career[];
};

export const CAREER_FIELDS = [
  "Luật & Trọng tài",
  "Chính sách & Ngoại giao",
  "Kinh tế & Phân tích dữ liệu",
  "Báo chí điều tra",
  "Nghiên cứu & Giáo dục",
  "Tâm lý & Tư vấn",
  "Kinh doanh & Đàm phán",
  "Thiết kế & Sáng tạo giải pháp",
] as const;

export const STYLE_INFO: Record<Style, { title: string; label: string; careers: readonly string[] }> = {
  logic: {
    title: "Kỵ Sĩ Lập Luận",
    label: "Lập luận logic",
    careers: ["Luật & Trọng tài", "Kinh tế & Phân tích dữ liệu", "Nghiên cứu & Giáo dục"],
  },
  empathy: {
    title: "Sứ Giả Đảo Chiều",
    label: "Đàm phán & đồng cảm",
    careers: ["Chính sách & Ngoại giao", "Tâm lý & Tư vấn", "Kinh doanh & Đàm phán"],
  },
  evidence: {
    title: "Thợ Săn Dữ Kiện",
    label: "Kiểm chứng dữ kiện",
    careers: ["Báo chí điều tra", "Kinh tế & Phân tích dữ liệu", "Nghiên cứu & Giáo dục"],
  },
  creative: {
    title: "Kiến Trúc Sư Phản Biện",
    label: "Sáng tạo giải pháp",
    careers: ["Thiết kế & Sáng tạo giải pháp", "Chính sách & Ngoại giao", "Kinh doanh & Đàm phán"],
  },
};

export const titleFor = (style: Style) => STYLE_INFO[style].title;

const SIGNALS: Record<Style, readonly string[]> = {
  logic: ["vì", "nên", "do đó", "vì vậy", "suy ra", "nếu", "thì", "bởi", "lý do", "kết luận"],
  empathy: ["họ", "cảm", "hiểu", "phụ huynh", "thầy cô", "bạn bè", "mọi người", "công bằng", "tôn trọng", "góc nhìn"],
  evidence: ["ví dụ", "dẫn chứng", "số liệu", "thực tế", "nghiên cứu", "khảo sát", "%", "năm", "trường hợp", "theo"],
  creative: ["đề xuất", "giải pháp", "thay vì", "có thể", "thử", "kết hợp", "quy định", "điều kiện", "ý tưởng", "cách"],
};

const count = (text: string, words: readonly string[]) =>
  words.reduce((total, word) => total + (text.includes(word) ? 1 : 0), 0);

const clamp10 = (value: number) => Math.max(1, Math.min(10, Math.round(value)));

const quote = (answers: readonly string[]) => {
  const longest = [...answers].sort((a, b) => b.length - a.length)[0] ?? "";
  return longest.length > 60 ? `${longest.slice(0, 57).trim()}…` : longest;
};

/** Bản chấm giả lập dựa trên dấu hiệu trong câu trả lời của người chơi. */
export function mockReview(answers: readonly string[], score: number): Review {
  const text = answers.join(" ").toLowerCase();
  const hits: Record<Style, number> = {
    logic: count(text, SIGNALS.logic),
    empathy: count(text, SIGNALS.empathy),
    evidence: count(text, SIGNALS.evidence),
    creative: count(text, SIGNALS.creative),
  };
  const style = STYLES.reduce((best, next) => (hits[next] > hits[best] ? next : best), STYLES[0]);
  const words = text.split(/\s+/).filter(Boolean).length;
  const cited = quote(answers);
  const because = cited ? `Trong câu “${cited}”, bạn` : "Trong ván này, bạn";
  const reasons: Record<Style, string> = {
    logic: `${because} nối quan điểm với lý do rất mạch lạc.`,
    empathy: `${because} đã đặt mình vào vị trí của người nghĩ khác.`,
    evidence: `${because} bám vào ví dụ và dữ kiện thay vì cảm tính.`,
    creative: `${because} đưa ra giải pháp có điều kiện cụ thể.`,
  };
  return {
    sharpness: clamp10(3 + hits.logic + words / 40 + score / 50),
    evidence: clamp10(2 + hits.evidence * 2 + words / 60),
    reversal: clamp10(3 + hits.empathy + hits.creative / 2 + score / 50),
    style,
    comment: `Thế mạnh nổi bật của bạn là ${STYLE_INFO[style].label.toLowerCase()}. Lần tới thử thêm một dẫn chứng cụ thể cho mỗi ý để lập luận chắc hơn nữa.`,
    careers: STYLE_INFO[style].careers.map((field) => ({ field, reason: reasons[style] })),
  };
}
