import { describe, expect, it } from "vitest";

import {
  HINT_COST,
  canAffordHint,
  initialState,
  isFinished,
  rankFor,
  requestHint,
  submitAnswer,
} from "@/lib/game";

describe("luật chơi màn 1", () => {
  it("bắt đầu với 100 điểm Tự Chủ và chưa mở ổ khóa nào", () => {
    expect(initialState()).toMatchObject({ score: 100, unlocked: 0 });
  });

  it("mỗi lần xin gợi ý trừ 15 điểm và không mở khóa", () => {
    const turn = requestHint(initialState());
    expect(HINT_COST).toBe(15);
    expect(turn.state.score).toBe(85);
    expect(turn.state.unlocked).toBe(0);
    expect(turn.replies).toHaveLength(1);
  });

  it("không cho xin gợi ý khi không đủ 15 điểm", () => {
    let state = initialState();
    for (let i = 0; i < 6; i++) state = requestHint(state).state;
    expect(state.score).toBe(10);
    expect(canAffordHint(state)).toBe(false);
    expect(requestHint(state).state.score).toBe(10);
  });

  it("câu trả lời hời hợt bị hỏi vặn lại, không mở khóa và không mất điểm", () => {
    const turn = submitAnswer(initialState(), "Nên cấm");
    expect(turn.unlockedNow).toBe(false);
    expect(turn.state.unlocked).toBe(0);
    expect(turn.state.score).toBe(100);
    expect(turn.replies).toHaveLength(1);
  });

  it("ba câu trả lời có lập luận mở lần lượt cả 3 ổ khóa", () => {
    let state = initialState();
    state = submitAnswer(
      state,
      "Mình nghĩ không nên cấm vì giờ ra chơi là thời gian riêng của học sinh",
    ).state;
    expect(state.unlocked).toBe(1);
    state = submitAnswer(
      state,
      "Tuy nhiên thầy cô có thể cho rằng điện thoại làm học sinh ít vận động",
    ).state;
    expect(state.unlocked).toBe(2);
    state = submitAnswer(
      state,
      "Mình đề xuất chỉ cho phép dùng ở khu vực riêng trong 10 phút",
    ).state;
    expect(state.unlocked).toBe(3);
    expect(isFinished(state)).toBe(true);
    expect(state.score).toBe(100);
  });

  it("danh hiệu phụ thuộc điểm Tự Chủ còn lại", () => {
    expect(rankFor(100).title).toBe("Bậc Thầy Socratic");
    expect(rankFor(70).title).toBe("Nhà Phản Biện Sắc Sảo");
    expect(rankFor(40).title).toBe("Người Tìm Lối");
    expect(rankFor(10).title).toBe("Tập Sự Mê Cung");
  });
});
