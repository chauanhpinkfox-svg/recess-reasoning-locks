import { describe, expect, it } from "vitest";

import {
  GAME_TITLE,
  HINT_COST,
  LEVELS,
  MODE_LIST,
  canAffordHint,
  initialState,
  isFinished,
  normalizeTopic,
  openingLines,
  rankFor,
  requestHint,
  submitAnswer,
} from "@/lib/game";

describe("luật chơi Đấu Trường Tư Duy", () => {
  it("có đúng tên game, 3 level và 2 chế độ người dùng đặt", () => {
    expect(GAME_TITLE).toBe("Đấu Trường Tư Duy");
    expect(LEVELS.map((level) => level.name)).toEqual(["Khởi Động", "Đảo Chiều", "Trùm Cuối"]);
    expect(MODE_LIST.map((mode) => mode.name)).toEqual(["Phá Án Đời Thường", "Giải Mã Bài Học"]);
  });

  it("bắt đầu với 100 điểm Tự Chủ và chưa qua level nào", () => {
    expect(initialState()).toMatchObject({ score: 100, unlocked: 0 });
  });

  it("đề tự nhập được đưa vào câu hỏi mở màn; đề quá ngắn bị từ chối", () => {
    expect(normalizeTopic("  ab ")).toBeNull();
    const topic = normalizeTopic("  Có nên   học thêm buổi tối? ");
    expect(topic).toBe("Có nên học thêm buổi tối?");
    expect(openingLines("bai-hoc", topic ?? "").join(" ")).toContain("Có nên học thêm buổi tối?");
  });

  it("mỗi lần xin gợi ý trừ 15 điểm và không qua level", () => {
    const turn = requestHint(initialState(), "doi-thuong");
    expect(HINT_COST).toBe(15);
    expect(turn.state.score).toBe(85);
    expect(turn.state.unlocked).toBe(0);
    expect(turn.replies).toHaveLength(1);
  });

  it("không cho xin gợi ý khi không đủ 15 điểm", () => {
    let state = initialState();
    for (let i = 0; i < 6; i++) state = requestHint(state, "bai-hoc").state;
    expect(state.score).toBe(10);
    expect(canAffordHint(state)).toBe(false);
    expect(requestHint(state, "bai-hoc").state.score).toBe(10);
  });

  it("câu trả lời hời hợt bị hỏi vặn lại, không qua level và không mất điểm", () => {
    const turn = submitAnswer(initialState(), "Nên cấm", "doi-thuong");
    expect(turn.unlockedNow).toBe(false);
    expect(turn.state.unlocked).toBe(0);
    expect(turn.state.score).toBe(100);
    expect(turn.mood).toBe("surprised");
  });

  it("ba câu trả lời có lập luận vượt lần lượt cả 3 level", () => {
    let state = initialState();
    const answers = [
      "Mình nghĩ không nên cấm vì giờ ra chơi là thời gian riêng của học sinh",
      "Tuy nhiên thầy cô có thể cho rằng điện thoại làm học sinh ít vận động",
      "Mình đề xuất chỉ cho phép dùng ở khu vực riêng trong 10 phút",
    ];
    answers.forEach((answer, index) => {
      const turn = submitAnswer(state, answer, "doi-thuong");
      expect(turn.mood).toBe("cheer");
      state = turn.state;
      expect(state.unlocked).toBe(index + 1);
    });
    expect(isFinished(state)).toBe(true);
    expect(state.score).toBe(100);
  });

  it("danh hiệu phụ thuộc điểm Tự Chủ còn lại", () => {
    expect(rankFor(100).title).toBe("Bậc Thầy Socratic");
    expect(rankFor(70).title).toBe("Nhà Phản Biện Sắc Sảo");
    expect(rankFor(40).title).toBe("Người Tìm Lối");
    expect(rankFor(10).title).toBe("Tập Sự Đấu Trường");
  });
});
