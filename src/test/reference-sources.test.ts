import { describe, expect, it } from "vitest";
import { MODES } from "@/lib/game";
import { referenceReadingPrompt, referencesForTopic } from "@/lib/reference-sources";

describe("Nguồn tham khảo theo đề", () => {
  it("mọi đề mẫu có nguồn xác định với tóm tắt và giới hạn", () => {
    for (const mode of Object.values(MODES)) {
      for (const preset of mode.presets) {
        const sources = referencesForTopic(preset.topic);
        expect(sources.length).toBeGreaterThan(0);
        for (const source of sources) {
          expect(new URL(source.url).protocol).toBe("https:");
          expect(source.publisher.length).toBeGreaterThan(0);
          expect(source.summary.length).toBeGreaterThan(0);
          expect(source.limitation.length).toBeGreaterThan(0);
        }
      }
    }
  });
  it("nguồn Văn học và điện thoại không bị dùng lẫn", () => {
    expect(referencesForTopic("Chí Phèo đáng thương hay đáng trách?")[0]?.publisher).toContain("Bảo tàng Văn học");
    expect(referencesForTopic("Có nên cấm học sinh dùng điện thoại trong giờ ra chơi?")[0]?.publisher).toBe("UNESCO");
  });
  it("không gán nguồn không liên quan hoặc bịa nguồn cho đề tự nhập", () => {
    expect(referencesForTopic("Vì sao cây xương rồng sống được ở sa mạc?")).toEqual([]);
    expect(referencesForTopic("Chí Phèo và AI có liên quan không?")).toEqual([]);
  });
  it("gợi mở đọc nguồn theo từng chặng", () => {
    expect(referenceReadingPrompt(0)).toContain("hỗ trợ lý do");
    expect(referenceReadingPrompt(1)).toContain("xem lại quan điểm");
    expect(referenceReadingPrompt(2)).toContain("kết luận có điều kiện");
  });
});