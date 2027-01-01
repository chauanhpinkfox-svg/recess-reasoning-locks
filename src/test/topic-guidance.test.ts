import { describe, expect, it } from "vitest";
import { initialState, LEVELS, MODES, openingLines, requestHint, submitAnswer } from "@/lib/game";
import { guidanceInputSchema, guidancePrompt, topicQuestion } from "@/lib/topic-guidance";

describe("Cú Soi bám sát đề ở mọi lượt", () => {
  it("mọi đề mẫu có câu hỏi riêng cho từng level, không dùng cùng một mẫu", () => {
    const topics = Object.values(MODES).flatMap(mode => mode.presets.map(preset => preset.topic));
    for (let level = 0; level < LEVELS.length; level++) {
      expect(new Set(topics.map(topic => topicQuestion(topic, level))).size).toBe(topics.length);
    }
    expect(openingLines("doi-thuong", topics[0] ?? "").join(" ")).toContain("điện thoại");
    expect(openingLines("bai-hoc", "Chí Phèo đáng thương hay đáng trách?").join(" ")).toContain("tác phẩm");
  });
  it("câu chuyển level và gợi ý dùng chi tiết đề AI, không hỏi về điện thoại", () => {
    const topic = "Dùng AI để làm bài tập có phải là gian lận?";
    const turn = submitAnswer(initialState(), "Mình nghĩ nên dùng AI vì giúp hiểu bài nhanh hơn", "doi-thuong", topic);
    expect(turn.state.unlocked).toBe(1);
    expect(turn.replies.join(" ")).toContain("AI");
    expect(turn.replies.join(" ")).not.toContain("điện thoại");
    const hint = requestHint(turn.state, "doi-thuong", topic, "Em chỉ dùng AI tìm lỗi");
    expect(hint.replies.join(" ")).toContain("Em chỉ dùng AI tìm lỗi");
    expect(hint.replies.join(" ")).toContain("gian lận");
    expect(hint.state.score).toBe(85);
  });
  it("câu hỏi vặn lại gắn với lời vừa nêu và đúng đề lịch sử", () => {
    const topic = "Vì sao chiến thắng Điện Biên Phủ 1954 được coi là bước ngoặt lịch sử?";
    const turn = submitAnswer(initialState(), "Em chưa rõ", "bai-hoc", topic);
    expect(turn.replies.join(" ")).toContain("Em chưa rõ");
    expect(turn.replies.join(" ")).toContain("đàm phán");
    expect(turn.replies.join(" ")).not.toContain("cấm");
  });
  it("đề tự nhập hoặc sửa không bị gán chi tiết từ một đề mẫu khác", () => {
    const topic = "Vì sao cây xương rồng sống được ở sa mạc?";
    for (let level = 0; level < 3; level++) {
      expect(topicQuestion(topic, level)).toContain(topic);
      expect(topicQuestion(topic, level)).not.toContain("điện thoại");
    }
  });
  it("AI nhận đúng đề, level và lời học sinh, yêu cầu không ép mọi bài thành nên/cấm", () => {
    const input = guidanceInputSchema.parse({ topic: "Chí Phèo đáng thương hay đáng trách?", mode: "bai-hoc", level: 1, kind: "followup", answers: ["Em thương Chí Phèo vì bị cự tuyệt quyền làm người"] });
    const prompt = guidancePrompt(input);
    expect(prompt).toContain(input.topic);
    expect(prompt).toContain(input.answers[0]);
    expect(prompt).toContain("không ép tranh luận nên/cấm");
    expect(guidanceInputSchema.safeParse({ ...input, level: 9 }).success).toBe(false);
    expect(guidanceInputSchema.safeParse({ ...input, answers: Array(31).fill("a") }).success).toBe(false);
  });
});