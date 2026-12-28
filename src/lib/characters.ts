// Ba nhân vật người chơi chọn lúc đầu.
export type CharacterId = "knight" | "princess" | "wizard";

export type Character = { id: CharacterId; name: string; trait: string; blurb: string };

export const CHARACTERS: readonly Character[] = [
  {
    id: "knight",
    name: "Hiệp Sĩ Thiết Giáp",
    trait: "Phản biện sắc bén",
    blurb: "Giáp sắt, chùm lông đỏ và thanh kiếm chém thẳng vào lỗ hổng lập luận.",
  },
  {
    id: "princess",
    name: "Công Chúa Vương Miện",
    trait: "Thuyết phục & góc nhìn nhân văn",
    blurb: "Lắng nghe mọi phía rồi thuyết phục bằng sự thấu hiểu.",
  },
  {
    id: "wizard",
    name: "Pháp Sư Rừng Sâu",
    trait: "Phân tích & bóc tách giả định",
    blurb: "Soi đèn lồng đom đóm vào từng giả định ẩn sau câu chữ.",
  },
];

export const CHARACTER_IDS = ["knight", "princess", "wizard"] as const;

export const characterById = (id: string | null | undefined): Character =>
  CHARACTERS.find((character) => character.id === id) ?? CHARACTERS[0]!;
