import { z } from "zod";
import type { Profile } from "./profile";
import type { GameState, ModeId } from "./game";
import type { Review } from "./review";
import type { RoomView } from "./classroom";
export type ChatMessage = { id: number; from: "bot" | "player" | "hint"; text: string };
export type Run = { id: string; mode: ModeId; topic: string; game: GameState; messages: ChatMessage[]; answers: string[]; review: Review | null; ai: boolean; awarded: number };
export type PlayerData = { profile: Profile; run: Run | null; earned: number; games: number; scoreTotal: number; title: string };
export type Snapshot = PlayerData & { roomView: RoomView | null; roomOwner: boolean; notice: string };
export const actionSchema = z.object({
  action: z.enum(["character", "buy", "equip", "start", "answer", "hint", "chip", "create-room", "join-room", "leave-room", "challenge"]),
  value: z.string().max(500).default(""),
  name: z.string().max(24).default(""),
  mode: z.enum(["doi-thuong", "bai-hoc"]).default("doi-thuong"),
});
export type Action = z.input<typeof actionSchema>;
export type ParsedAction = z.output<typeof actionSchema>;
export const reviewSchema = z.object({ sharpness: z.number().min(0).max(10), evidence: z.number().min(0).max(10), reversal: z.number().min(0).max(10), style: z.enum(["logic", "empathy", "evidence", "creative"]), comment: z.string().max(1000), careers: z.array(z.object({ field: z.string().max(100), reason: z.string().max(500) })).min(2).max(3) });
export const tutorSchema = z.object({ passed: z.boolean(), opposite: z.string().max(700), situation: z.string().max(700), question: z.string().min(1).max(1000) });
