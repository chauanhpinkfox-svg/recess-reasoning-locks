import { ArrowLeft, ArrowRight, BookOpenText, Lightbulb, Play, Search, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";

import { GameButton } from "@/components/game/GameButton";
import { Mascot } from "@/components/game/Mascot";
import {
  GAME_TAGLINE,
  GAME_TITLE,
  LEVELS,
  MASCOT_NAME,
  MAX_TOPIC_LENGTH,
  MIN_TOPIC_LENGTH,
  MODES,
  MODE_LIST,
  normalizeTopic,
  type ModeId,
} from "@/lib/game";
import { cn } from "@/lib/utils";

export const MODE_LOOK: Record<
  ModeId,
  { icon: LucideIcon; card: string; ink: string; chip: string; number: string }
> = {
  "doi-thuong": {
    icon: Search,
    card: "bg-gradient-sunset edge-coral",
    ink: "text-coral-foreground",
    chip: "bg-coral/20 text-coral-foreground border-coral edge-coral",
    number: "Chế độ 1",
  },
  "bai-hoc": {
    icon: BookOpenText,
    card: "bg-gradient-ocean edge-sky",
    ink: "text-sky-foreground",
    chip: "bg-sky/25 text-sky-foreground border-sky edge-sky",
    number: "Chế độ 2",
  },
};

export function HomeScreen({ onPick }: { onPick: (mode: ModeId) => void }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col justify-center gap-5 px-4 py-6">
      <header className="flex flex-col items-center text-center">
        <Mascot mood="happy" className="size-24 sm:size-28" />
        <h1 className="mt-1 font-display text-4xl leading-tight font-extrabold sm:text-5xl">
          <span className="bg-gradient-primary bg-clip-text text-transparent">{GAME_TITLE}</span>
        </h1>
        <p className="mt-2 rounded-full bg-sun px-4 py-1 font-display text-base font-bold text-sun-foreground sm:text-lg">
          {GAME_TAGLINE}
        </p>
        <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
          Vượt 3 level cùng {MASCOT_NAME}, giữ điểm Tự Chủ thật cao và giành huy hiệu cao thủ lập luận.
        </p>
        <ul className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Các level">
          {LEVELS.map((level, index) => (
            <li
              key={level.name}
              className="rounded-full border-2 border-card bg-card/70 px-3 py-1 text-xs font-bold text-secondary-foreground"
            >
              Lv.{index + 1} {level.name}
            </li>
          ))}
        </ul>
      </header>

      <section aria-labelledby="pick-mode">
        <h2 id="pick-mode" className="mb-3 text-center font-display text-xl font-extrabold sm:text-2xl">
          Chọn chế độ chơi
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {MODE_LIST.map((mode) => {
            const look = MODE_LOOK[mode.id];
            const Icon = look.icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onPick(mode.id)}
                className={cn(
                  "btn-3d group relative flex cursor-pointer flex-col items-start gap-3 overflow-hidden rounded-3xl p-5 text-left outline-hidden focus-visible:ring-3 focus-visible:ring-ring sm:p-6",
                  look.card,
                  look.ink,
                )}
              >
                <span
                  aria-hidden
                  className="absolute -top-8 -right-8 size-32 rounded-full bg-card/25"
                />
                <span
                  aria-hidden
                  className="absolute right-10 -bottom-10 size-24 rounded-full bg-card/20"
                />
                <span className="relative flex size-16 items-center justify-center rounded-2xl bg-card shadow-soft transition-transform group-hover:-rotate-6 group-hover:scale-110">
                  <Icon className="size-8" aria-hidden />
                </span>
                <span className="relative">
                  <span className="block text-xs font-bold tracking-wider uppercase opacity-80">
                    {look.number}
                  </span>
                  <span className="block font-display text-2xl leading-tight font-extrabold sm:text-3xl">
                    {mode.name}
                  </span>
                </span>
                <span className="relative text-sm font-medium opacity-90 sm:text-base">
                  {mode.description}
                </span>
                <span className="relative flex flex-wrap gap-1.5">
                  {mode.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-card/60 px-2.5 py-0.5 text-xs font-bold">
                      {tag}
                    </span>
                  ))}
                </span>
                <span className="relative mt-1 inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 font-display text-sm font-extrabold">
                  Vào chơi
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export function SetupScreen({
  mode: modeId,
  onBack,
  onStart,
}: {
  mode: ModeId;
  onBack: () => void;
  onStart: (topic: string) => void;
}) {
  const mode = MODES[modeId];
  const look = MODE_LOOK[modeId];
  const Icon = look.icon;
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const topic = normalizeTopic(draft);
    if (!topic) {
      setError(true);
      return;
    }
    onStart(topic);
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-4 px-4 py-5">
      <div>
        <GameButton tone="plain" onClick={onBack} className="h-10 px-3 text-sm">
          <ArrowLeft aria-hidden /> Đổi chế độ
        </GameButton>
      </div>

      <header className={cn("flex items-center gap-3 rounded-3xl p-4 shadow-soft", look.card, look.ink)}>
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-card">
          <Icon className="size-7" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wider uppercase opacity-80">{look.number}</p>
          <h1 className="font-display text-2xl leading-tight font-extrabold sm:text-3xl">{mode.name}</h1>
          <p className="text-sm font-medium opacity-90">{mode.tagline}</p>
        </div>
      </header>

      <div className="flex items-end gap-2">
        <Mascot mood={error ? "surprised" : draft.trim() ? "cheer" : "happy"} className="size-16" />
        <p className="relative mb-2 rounded-2xl rounded-bl-sm bg-card px-3.5 py-2 text-sm font-medium shadow-soft">
          {error
            ? "Ơ, đề ngắn quá mình chưa hiểu. Viết rõ hơn chút nha!"
            : draft.trim()
              ? "Đề này nghe hóc búa đấy. Bấm bắt đầu thôi!"
              : "Tự nghĩ một đề thật hóc búa, hoặc chọn nhanh ý tưởng bên dưới nhé!"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl border-2 border-card bg-card/90 p-4 shadow-soft">
        <label htmlFor="topic" className="font-display text-lg font-extrabold">
          Tự nhập đề bài của bạn
        </label>
        <textarea
          id="topic"
          value={draft}
          rows={3}
          maxLength={MAX_TOPIC_LENGTH}
          aria-invalid={error}
          aria-describedby="topic-help"
          onChange={(event) => {
            setDraft(event.target.value);
            setError(false);
          }}
          placeholder={mode.placeholder}
          className={cn(
            "mt-2 w-full resize-none rounded-2xl border-2 bg-background px-3.5 py-2.5 text-base outline-hidden transition-colors placeholder:text-muted-foreground focus:border-primary",
            error ? "border-destructive" : "border-input",
          )}
        />
        <div id="topic-help" className="mt-1 flex justify-between gap-3 text-xs">
          <span className={error ? "font-semibold text-destructive" : "text-muted-foreground"}>
            {error
              ? `Đề bài cần ít nhất ${MIN_TOPIC_LENGTH} ký tự.`
              : "Câu hỏi hoặc nhận định bất kỳ đều được."}
          </span>
          <span className="shrink-0 text-muted-foreground tabular-nums">
            {draft.length}/{MAX_TOPIC_LENGTH}
          </span>
        </div>
        <GameButton type="submit" className="mt-3 h-14 w-full text-lg">
          <Play aria-hidden /> Bắt đầu chơi
        </GameButton>
      </form>

      <section
        aria-labelledby="ideas"
        className="rounded-3xl border-2 border-dashed border-primary/30 bg-card/60 p-4"
      >
        <h2 id="ideas" className="flex items-center gap-2 font-display text-lg font-extrabold">
          <Lightbulb className="size-5 text-sun-foreground" aria-hidden /> Ý tưởng chủ đề có sẵn
        </h2>
        <p className="text-xs text-muted-foreground">Bấm một thẻ để lấy đề mẫu, bạn vẫn sửa lại được.</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {mode.presets.map((preset) => {
            const active = draft === preset.topic;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                title={preset.topic}
                onClick={() => {
                  setDraft(preset.topic);
                  setError(false);
                }}
                className={cn(
                  "btn-3d mb-[5px] cursor-pointer rounded-full border-2 px-4 py-2 text-sm font-bold outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                  active ? "border-primary bg-gradient-primary text-primary-foreground edge-primary" : look.chip,
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
