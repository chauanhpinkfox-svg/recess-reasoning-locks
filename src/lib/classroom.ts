// Kiểu dữ liệu chung và dữ liệu mẫu cho "Cộng Đồng Lớp".
import type { CharacterId } from "@/lib/characters";
import type { ModeId } from "@/lib/game";

export const ROOM_CODE_LENGTH = 6;
export const ROOM_CODE_PATTERN = /^[A-Z0-9]{6}$/;
export const DEMO_CODE = "DEMO01";

export type LeaderRow = {
  name: string;
  character: CharacterId;
  title: string;
  stars: number;
  games: number;
  /** Điểm Tự Chủ trung bình mỗi ván. */
  average: number;
};

export type Challenge = { topic: string; mode: ModeId };
export type RoomView = { code: string; name: string; challenge: Challenge | null; rows: LeaderRow[] };

export const normalizeCode = (raw: string) =>
  raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, ROOM_CODE_LENGTH);

export const sortRows = (rows: readonly LeaderRow[]) =>
  [...rows].sort((a, b) => b.stars - a.stars || b.average - a.average);

/** Lớp mẫu để demo khi chưa có mạng hoặc chưa có lớp thật. */
export function sampleRoom(): RoomView {
  const rows: LeaderRow[] = [
    { name: "Minh Anh", character: "princess", title: "Sứ Giả Đảo Chiều", stars: 410, games: 4, average: 92 },
    { name: "Gia Bảo", character: "knight", title: "Kỵ Sĩ Lập Luận", stars: 360, games: 4, average: 81 },
    { name: "Khánh Linh", character: "wizard", title: "Thợ Săn Dữ Kiện", stars: 330, games: 3, average: 88 },
    { name: "Đức Huy", character: "knight", title: "Kiến Trúc Sư Phản Biện", stars: 220, games: 2, average: 70 },
    { name: "Thảo Nhi", character: "princess", title: "Kỵ Sĩ Lập Luận", stars: 190, games: 2, average: 78 },
    { name: "Quốc Khang", character: "wizard", title: "Sứ Giả Đảo Chiều", stars: 110, games: 1, average: 55 },
  ];
  return {
    code: DEMO_CODE,
    name: "Lớp 9A1 (mẫu)",
    challenge: { topic: "Dùng AI để làm bài tập có phải là gian lận?", mode: "doi-thuong" },
    rows: sortRows(rows),
  };
}
