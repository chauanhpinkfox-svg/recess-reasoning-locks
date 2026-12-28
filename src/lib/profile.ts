// Hồ sơ người chơi lưu trên máy: nhân vật, Sao Lý Lẽ, đồ đã mua và đang trang bị.
import { CHARACTER_IDS, type CharacterId } from "@/lib/characters";
import { SLOTS, itemById, type Slot } from "@/lib/items";

export const STARS_PER_LEVEL = 20;
export const STARS_PER_WIN = 50;
export const STARS_HIGH_SCORE_BONUS = 30;
export const HIGH_SCORE = 85;
export const PROFILE_KEY = "dau-truong-tu-duy:profile:v1";
export const MAX_NAME_LENGTH = 24;

export type Room = { code: string; name: string; demo: boolean };

export type Profile = {
  name: string;
  character: CharacterId | null;
  stars: number;
  owned: string[];
  equipped: Record<Slot, string | null>;
  room: Room | null;
};

export const defaultProfile = (): Profile => ({
  name: "",
  character: null,
  stars: 0,
  owned: [],
  equipped: { hat: null, cape: null, tool: null, frame: null, pet: null },
  room: null,
});

/** Sao thưởng khi thắng ván: +50, thêm +30 nếu giữ từ 85 Điểm Tự Chủ. */
export const starsForWin = (score: number) =>
  STARS_PER_WIN + (score >= HIGH_SCORE ? STARS_HIGH_SCORE_BONUS : 0);

export const addStars = (profile: Profile, amount: number): Profile => ({
  ...profile,
  stars: Math.max(0, profile.stars + amount),
});

export const isOwned = (profile: Profile, itemId: string) => {
  const item = itemById(itemId);
  return !!item && (item.price === 0 || profile.owned.includes(itemId));
};

export type BuyResult = { ok: true; profile: Profile } | { ok: false; reason: "unknown" | "owned" | "poor" };

/** Mua vật phẩm bằng Sao Lý Lẽ và trang bị ngay. */
export function buyItem(profile: Profile, itemId: string): BuyResult {
  const item = itemById(itemId);
  if (!item) return { ok: false, reason: "unknown" };
  if (isOwned(profile, itemId)) return { ok: false, reason: "owned" };
  if (profile.stars < item.price) return { ok: false, reason: "poor" };
  return {
    ok: true,
    profile: {
      ...profile,
      stars: profile.stars - item.price,
      owned: [...profile.owned, itemId],
      equipped: { ...profile.equipped, [item.slot]: itemId },
    },
  };
}

/** Trang bị vật phẩm đã có; bấm lại vật phẩm đang dùng thì tháo ra. */
export function toggleEquip(profile: Profile, itemId: string): Profile {
  const item = itemById(itemId);
  if (!item || !isOwned(profile, itemId)) return profile;
  const next = profile.equipped[item.slot] === itemId ? null : itemId;
  return { ...profile, equipped: { ...profile.equipped, [item.slot]: next } };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Đọc hồ sơ từ localStorage, bỏ qua mọi giá trị hỏng. */
export function parseProfile(raw: string | null): Profile {
  const base = defaultProfile();
  if (!raw) return base;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return base;
  }
  if (!isRecord(data)) return base;
  const character = CHARACTER_IDS.find((id) => id === data["character"]) ?? null;
  const owned = Array.isArray(data["owned"])
    ? data["owned"].filter((id): id is string => typeof id === "string" && !!itemById(id))
    : [];
  const profile: Profile = {
    ...base,
    name: typeof data["name"] === "string" ? data["name"].slice(0, MAX_NAME_LENGTH) : "",
    character,
    stars: typeof data["stars"] === "number" && data["stars"] > 0 ? Math.floor(data["stars"]) : 0,
    owned,
  };
  const equipped = data["equipped"];
  if (isRecord(equipped)) {
    for (const slot of SLOTS) {
      const id = equipped[slot];
      if (typeof id === "string" && itemById(id)?.slot === slot && isOwned(profile, id)) {
        profile.equipped[slot] = id;
      }
    }
  }
  const room = data["room"];
  if (isRecord(room) && typeof room["code"] === "string" && typeof room["name"] === "string") {
    profile.room = { code: room["code"], name: room["name"], demo: room["demo"] === true };
  }
  return profile;
}
