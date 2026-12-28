// Phụ kiện và vật phẩm của Cửa Hàng Trang Phục. Giá 0 = có sẵn từ đầu.
export type Slot = "hat" | "cape" | "tool" | "frame" | "pet";

export const SLOTS: readonly Slot[] = ["hat", "cape", "tool", "frame", "pet"];

export const SLOT_LABEL: Record<Slot, string> = {
  hat: "Mũ / Vương miện",
  cape: "Áo choàng",
  tool: "Vũ khí / Đạo cụ",
  frame: "Hiệu ứng viền",
  pet: "Thú cưng",
};

export type Item = {
  id: string;
  slot: Slot;
  name: string;
  price: number;
  /** Tranh pixel: mỗi ký tự là một ô màu trong PIXEL_PALETTE, dấu chấm là trống. */
  art?: readonly string[];
  /** Vật phẩm đội phía trên đầu thay vì cầm tay. */
  aboveHead?: boolean;
};

export const PIXEL_PALETTE: Record<string, string> = {
  Y: "#ffd23f", O: "#e8891c", R: "#d83a34", B: "#3aa7e8", P: "#7b4bd6", p: "#b08cf0",
  S: "#e9c46a", W: "#ffffff", D: "#6b4423", w: "#b5793c", C: "#8fe9ff", K: "#1c2230",
  G: "#6fd94a", g: "#3c9a3a", N: "#27306b", L: "#2f8f5b", l: "#7fd08a", k: "#ff8fb8",
  A: "#9aa3b2", F: "#ff9a2e", I: "#bff1ff",
};

const CAPE = (main: string, dot: string): readonly string[] =>
  [
    "..MMMMM..",
    ".MMMMMMM.",
    ".MMdMMMM.",
    "MMMMMMdMM",
    "MMMMMMMMM",
    "MdMMMMMMM",
    "MMMMMdMMM",
    "MMMMMMMMM",
    "MM.MMM.MM",
  ].map((row) => row.replaceAll("M", main).replaceAll("d", dot));

export const ITEMS: readonly Item[] = [
  { id: "crown", slot: "hat", name: "Vương miện vàng", price: 0,
    art: ["Y...Y...Y", "YY.YYY.YY", "YYYYYYYYY", "YRYYBYYRY", "OOOOOOOOO"] },
  { id: "witch-hat", slot: "hat", name: "Mũ phù thủy tím", price: 60,
    art: ["....PP.....", "...PPp.....", "...PPPp....", "..PPPPPp...", "..YYYYYY...", ".PPPPPPPP..", "PPPPPPPPPPP"] },
  { id: "straw-hat", slot: "hat", name: "Mũ rơm du hành", price: 40,
    art: ["...SSSSS...", "..SSSSSSS..", "..RRRRRRR..", "SSSSSSSSSSS"] },
  { id: "cape-red", slot: "cape", name: "Áo choàng đỏ", price: 0, art: CAPE("R", "R") },
  { id: "cape-night", slot: "cape", name: "Áo choàng đêm sao", price: 80, art: CAPE("N", "Y") },
  { id: "cape-leaf", slot: "cape", name: "Áo choàng lá rừng", price: 70, art: CAPE("L", "l") },
  { id: "wood-sword", slot: "tool", name: "Kiếm gỗ", price: 0,
    art: ["..w..", ".www.", ".wDw.", ".wDw.", ".wDw.", ".wDw.", ".wDw.", "DDDDD", "..D..", "..D.."] },
  { id: "light-shield", slot: "tool", name: "Khiên ánh sáng", price: 0,
    art: ["YYYYYYYYY", "YCCCWCCCY", "YCCCWCCCY", "YWWWWWWWY", "YCCCWCCCY", "YCCCWCCCY", ".YCCWCCY.", "..YCWCY..", "...YYY..."] },
  { id: "truth-lens", slot: "tool", name: "Kính soi sự thật", price: 0,
    art: ["..KKKK...", ".KCCCCK..", "KCCWCCCK.", "KCWCCCCK.", "KCCCCCCK.", ".KCCCCK..", "..KKKKD..", "......DD.", ".......DD"] },
  { id: "halo", slot: "tool", name: "Vầng hào quang", price: 0, aboveHead: true,
    art: [".YYYYYYYYY.", "Y.........Y", ".YYYYYYYYY."] },
  { id: "old-book", slot: "tool", name: "Sách cổ ngàn năm", price: 50,
    art: ["RRRRRRRR", "RWWWWWWR", "RWKKKKWR", "RWWWWWWR", "RWKKKWWR", "RWWWWWWR", "RRRRRRRR", "DDDDDDDD"] },
  { id: "frame-firefly", slot: "frame", name: "Viền đom đóm", price: 60 },
  { id: "frame-fire", slot: "frame", name: "Viền lửa", price: 90 },
  { id: "frame-ice", slot: "frame", name: "Viền băng", price: 90 },
  { id: "pet-owl", slot: "pet", name: "Cú Soi tí hon", price: 120 },
  { id: "pet-cat", slot: "pet", name: "Mèo thám tử", price: 100,
    art: ["O.....O..", "OO...OO..", "OOOOOOO..", "OKOOOKO.O", "OOOkOOO.O", "OOOOOOOOO", ".OOOOOOO.", ".O.O.O.O."] },
  { id: "pet-slime", slot: "pet", name: "Slime rêu", price: 70,
    art: ["..GGGGG..", ".GlGGGGG.", "GGWKGWKGG", "GGGGGGGGG", "gGGGGGGGg", ".ggggggg."] },
];

export const itemById = (id: string | null | undefined): Item | undefined =>
  id ? ITEMS.find((item) => item.id === id) : undefined;
