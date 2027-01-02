import { ArrowLeft, Lightbulb, RotateCcw, Send, Sparkles, Trophy } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getTopicGuidance } from "@/lib/topic-guidance.functions";
import { topicHint, topicQuestion, type GuidanceInput } from "@/lib/topic-guidance";

import { Fireworks } from "@/components/game/Fireworks";
import { GameButton } from "@/components/game/GameButton";
import { JourneyMap } from "@/components/game/JourneyMap";
import { Mascot } from "@/components/game/Mascot";
import { ReferencePanel } from "@/components/game/ReferencePanel";
import { MODE_LOOK } from "@/components/game/StartScreen";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  GAME_TAGLINE,
  GAME_TITLE,
  HINT_COST,
  LEVELS,
  MASCOT_NAME,
  MODES,
  START_SCORE,
  canAffordHint,
  initialState,
  isFinished,
  openingLines,
  rankFor,
  requestHint,
  submitAnswer,
  type GameState,
  type ModeId,
  type Mood,
  type Turn,
} from "@/lib/game";
import { cn } from "@/lib/utils";

type Message = { id: number; from: "bot" | "player" | "hint"; text: string };

const MOOD_STATUS: Record<Mood, string> = {
  happy: "Sẵn sàng soi lập luận của bạn!",
  thinking: "Hmm, để mình soi kỹ xem nào…",
  surprised: "Ơ kìa, chưa thuyết phục lắm đâu!",
  cheer: "Quá đỉnh! Bạn vừa vượt level!",
};

export function PlayScreen({
  mode: modeId,
  topic,
  onExit,
}: {
  mode: ModeId;
  topic: string;
  onExit: () => void;
}) {
  const mode = MODES[modeId];
  const look = MODE_LOOK[modeId];
  const opening = (): Message[] =>
    openingLines(modeId, topic).map((text, index) => ({ id: index + 1, from: "bot", text }));

  const [game, setGame] = useState<GameState>(initialState);
  const [messages, setMessages] = useState<Message[]>(opening);
  const [draft, setDraft] = useState("");
  const [mood, setMood] = useState<Mood>("thinking");
  const [aiStatus, setAiStatus] = useState("Cú Soi đang đọc đề của bạn…");
  const [burst, setBurst] = useState<{ level: number; id: number } | null>(null);
  const [resultOpen, setResultOpen] = useState(false);
  const nextId = useRef(100);
  const answers = useRef<string[]>([]);
  const callGuidance = useServerFn(getTopicGuidance);
  const guidance = useMutation({ mutationFn: (data: GuidanceInput) => callGuidance({ data }), retry: false });
  const openingRequest = useRef<Promise<{ replies: string[]; ai: boolean }> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const thinking = mood === "thinking";
  const finished = isFinished(game);
  const level = LEVELS[game.unlocked];
  const rank = rankFor(game.score);
  const scorePercent = Math.max(0, Math.min(100, (game.score / START_SCORE) * 100));

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  useEffect(() => {
    let active = true;
    // Reuse the initial request if React remounts the effect; never duplicate inference.
    openingRequest.current ??= guidance.mutateAsync({ topic, mode: modeId, level: 0, kind: "opening", answers: [] });
    openingRequest.current.then(response => {
      if (!active) return;
      setMessages([{ id: 1, from: "bot", text: openingLines(modeId, topic)[0] ?? "Hú hú!" }, ...response.replies.map(text => ({ id: nextId.current++, from: "bot" as const, text }))]);
      setAiStatus(response.ai ? "AI · Câu hỏi riêng theo đề của bạn" : "AI chưa khả dụng · Đang dùng câu hỏi dự phòng theo đề");
      setMood("happy");
    }).catch(() => {
      if (!active) return;
      setAiStatus("AI chưa khả dụng · Đang dùng câu hỏi dự phòng theo đề");
      setMood("happy");
    });
    return () => { active = false; };
  }, [topic, modeId]);

  const push = (from: Message["from"], texts: string[]) =>
    setMessages((prev) => [...prev, ...texts.map((text) => ({ id: nextId.current++, from, text }))]);

  const playTurn = async (turn: Turn, from: "bot" | "hint") => {
    setMood("thinking");
    let replies = turn.replies;
    if (!isFinished(turn.state)) {
      try {
        const response = await guidance.mutateAsync({ topic, mode: modeId, level: turn.state.unlocked, kind: from === "hint" ? "hint" : "followup", answers: answers.current.slice(-30), recentQuestions: messages.filter(message => message.from !== "player").slice(-6).map(message => message.text.slice(0, 1000)) });
        replies = [...(turn.unlockedNow ? [turn.replies[0] ?? "Qua level!"] : []), ...response.replies];
        setAiStatus(response.ai ? "AI · Câu hỏi riêng theo đề và ý của bạn" : "AI chưa khả dụng · Đang dùng câu hỏi dự phòng theo đề");
      } catch {
        setAiStatus("AI chưa khả dụng · Đang dùng câu hỏi dự phòng theo đề");
        replies = [...(turn.unlockedNow ? [turn.replies[0] ?? "Qua level!"] : []), from === "hint" ? topicHint(topic, turn.state.unlocked, answers.current.at(-1)) : `${answers.current.at(-1) ? `Bạn vừa nêu: “${answers.current.at(-1)?.slice(0, 220)}”. ` : ""}${topicQuestion(topic, turn.state.unlocked)}`];
      }
    }
    setGame(turn.state);
    push(from, replies);
    setMood(turn.mood);
    if (turn.unlockedNow) setBurst((prev) => ({ level: turn.state.unlocked - 1, id: (prev?.id ?? 0) + 1 }));
    if (isFinished(turn.state)) setResultOpen(true);
    else inputRef.current?.focus();
  };

  const handleSend = (event?: FormEvent) => {
    event?.preventDefault();
    const answer = draft.trim();
    if (!answer || thinking || finished) return;
    push("player", [answer]);
    answers.current.push(answer);
    setDraft("");
    void playTurn(submitAnswer(game, answer, modeId, topic), "bot");
  };

  const handleHint = () => {
    if (thinking || !canAffordHint(game)) return;
    push("player", ["Cho mình xin một gợi ý với!"]);
    void playTurn(requestHint(game, modeId, topic, answers.current.at(-1)), "hint");
  };

  const handleRestart = async () => {
    answers.current = [];
    nextId.current = 100;
    setGame(initialState());
    setMessages(opening());
    setDraft("");
    setMood("thinking");
    setBurst(null);
    setResultOpen(false);
    try {
      const response = await guidance.mutateAsync({ topic, mode: modeId, level: 0, kind: "opening", answers: [] });
      setMessages([{ id: 1, from: "bot", text: openingLines(modeId, topic)[0] ?? "Hú hú!" }, ...response.replies.map(text => ({ id: nextId.current++, from: "bot" as const, text }))]);
      setAiStatus(response.ai ? "AI · Câu hỏi riêng theo đề của bạn" : "AI chưa khả dụng · Đang dùng câu hỏi dự phòng theo đề");
    } catch {
      setAiStatus("AI chưa khả dụng · Đang dùng câu hỏi dự phòng theo đề");
    }
    setMood("happy");
  };

  return (
    <main className="mx-auto flex h-dvh w-full max-w-5xl flex-col gap-3 p-3 md:grid md:grid-cols-[19rem_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:gap-4 md:p-4">
      <aside className="flex shrink-0 flex-col gap-2.5 md:gap-4 md:overflow-y-auto md:pr-1 md:pb-2">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <GameButton tone="plain" onClick={onExit} disabled={thinking} aria-label="Chọn đề khác" className="size-11 px-0">
            <ArrowLeft aria-hidden />
          </GameButton>
          <div className="min-w-0 leading-tight">
            <h1 className="truncate font-display text-xl font-extrabold md:text-2xl">
              <span className="bg-gradient-primary bg-clip-text text-transparent">{GAME_TITLE}</span>
            </h1>
            <p className="text-xs font-semibold text-muted-foreground">{GAME_TAGLINE}</p>
          </div>
        </div>

        <JourneyMap
          unlocked={game.unlocked}
          burst={burst}
          className="rounded-3xl border-2 border-card bg-card/60 px-2 py-2.5 md:p-4"
        />

        <section className="rounded-3xl border-2 border-card bg-card/90 p-3 shadow-soft md:p-4">
          <p
            className={cn(
              "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase",
              look.card,
              look.ink,
            )}
          >
            {mode.name}
          </p>
          <h2
            className="mt-1 line-clamp-2 font-display text-base leading-snug font-bold md:line-clamp-none md:text-lg"
            data-testid="topic"
          >
            {topic}
          </h2>

          <div className="mt-2.5">
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-bold">Điểm Tự Chủ</span>
              <span className="font-display text-xl font-extrabold tabular-nums" data-testid="score">
                {game.score}
                <span className="text-xs font-semibold text-muted-foreground"> / {START_SCORE}</span>
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Điểm Tự Chủ"
              aria-valuemin={0}
              aria-valuemax={START_SCORE}
              aria-valuenow={game.score}
              className="mt-1 h-4 overflow-hidden rounded-full border-2 border-card bg-muted shadow-inner"
            >
              <div
                className={cn(
                  "relative h-full rounded-full transition-[width] duration-500 ease-out",
                  game.score > 60
                    ? "bg-gradient-ocean"
                    : game.score > 30
                      ? "bg-gradient-sunset"
                      : "bg-coral",
                )}
                style={{ width: `${scorePercent}%` }}
              >
                <span className="absolute inset-x-1.5 top-0.5 h-1 rounded-full bg-card/50" />
              </div>
            </div>
          </div>
        </section>
        <ReferencePanel topic={topic} level={game.unlocked} />
      </aside>

      <section
        aria-label="Khung trò chuyện"
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-2 border-card bg-card/80 shadow-soft backdrop-blur-sm"
      >
        <div className="flex shrink-0 items-center gap-3 border-b-2 border-card bg-secondary/70 px-3 py-1.5">
          <Mascot mood={mood} className="size-14 md:size-16" />
          <div className="min-w-0 leading-tight">
            <p className="font-display text-base font-extrabold">{MASCOT_NAME}</p>
            <p className="truncate text-xs font-medium text-muted-foreground" data-testid="mascot-status">
              {MOOD_STATUS[mood]}
            </p>
          </div>
          {level && (
            <span className="ml-auto hidden shrink-0 rounded-full bg-gradient-primary px-3 py-1 text-xs font-bold text-primary-foreground sm:inline-block">
              Lv.{game.unlocked + 1} {level.name}
            </span>
          )}
        </div>

        <p className="shrink-0 px-3 py-1 text-xs text-muted-foreground" role="status" data-testid="ai-status">{aiStatus}</p>

        <div
          className="flex-1 space-y-3 overflow-y-auto p-3 sm:p-4"
          role="log"
          aria-live="polite"
          data-testid="chat-log"
        >
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}
          {thinking && (
            <div className="flex items-end gap-2">
              <Mascot mood="thinking" decorative className="size-8" />
              <div className="flex w-fit animate-bubble-in items-center gap-1.5 rounded-2xl rounded-bl-md bg-secondary px-4 py-3">
                <span className="sr-only">{MASCOT_NAME} đang suy nghĩ…</span>
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="size-2 animate-dot rounded-full bg-primary"
                    style={{ animationDelay: `${dot * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {finished ? (
          <div className="grid grid-cols-2 gap-2.5 border-t-2 border-card bg-card p-3">
            <GameButton tone="sun" onClick={() => setResultOpen(true)}>
              <Trophy aria-hidden /> Xem kết quả
            </GameButton>
            <GameButton onClick={handleRestart}>
              <RotateCcw aria-hidden /> Chơi lại
            </GameButton>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-2 border-t-2 border-card bg-card p-3">
            <label htmlFor="answer" className="sr-only">
              Câu trả lời của bạn
            </label>
            <textarea
              id="answer"
              ref={inputRef}
              value={draft}
              rows={2}
              maxLength={500}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  handleSend(event);
                }
              }}
              placeholder="Nhập câu trả lời của bạn…"
              className="w-full resize-none rounded-2xl border-2 border-input bg-background px-3.5 py-2 text-base outline-hidden transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-2.5">
              <GameButton type="submit" disabled={!draft.trim() || thinking}>
                <Send aria-hidden /> Gửi
              </GameButton>
              <GameButton
                tone="sun"
                onClick={handleHint}
                disabled={thinking || !canAffordHint(game)}
                className="px-2 text-sm sm:text-base"
              >
                <Lightbulb aria-hidden /> Xin gợi ý (-{HINT_COST} điểm)
              </GameButton>
            </div>
            {!canAffordHint(game) && (
              <p className="text-center text-xs text-muted-foreground">
                Hết điểm để xin gợi ý rồi. Tự mình suy luận tiếp nhé, bạn làm được mà!
              </p>
            )}
          </form>
        )}
      </section>

      <Dialog open={resultOpen} onOpenChange={setResultOpen}>
        <DialogContent className="max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md gap-3 overflow-y-auto rounded-3xl border-4 border-card bg-background p-5 text-center sm:rounded-3xl">
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <Fireworks className="top-[12%] left-[16%]" spread={80} repeat={3} />
            <Fireworks className="top-[10%] left-[84%]" spread={80} delay={0.3} repeat={3} />
            <Fireworks className="top-[30%] left-1/2" spread={120} count={18} delay={0.6} repeat={3} />
          </div>
          <Mascot mood="cheer" className="mx-auto size-24" />
          <DialogHeader className="items-center space-y-0.5 sm:text-center">
            <DialogTitle className="font-display text-2xl leading-tight font-extrabold">
              Chúc mừng! Bạn đã thắng cả 3 Level
            </DialogTitle>
            <DialogDescription>{MASCOT_NAME} xin ngả mũ trước lập luận của bạn.</DialogDescription>
          </DialogHeader>

          <div className="relative rounded-3xl bg-gradient-primary p-4 text-primary-foreground shadow-soft">
            <p className="text-xs font-bold tracking-wider uppercase opacity-85">Huy hiệu danh hiệu</p>
            <p
              className="mt-1 flex items-center justify-center gap-1.5 font-display text-2xl leading-tight font-extrabold"
              data-testid="rank-title"
            >
              <Sparkles className="size-5 shrink-0" aria-hidden />
              {rank.title}
            </p>
            <p className="mt-1 text-sm opacity-90">{rank.note}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-mint/40 p-3">
              <p className="text-xs font-semibold text-mint-foreground">Điểm Tự Chủ còn lại</p>
              <p
                className="font-display text-3xl font-extrabold text-mint-foreground tabular-nums"
                data-testid="final-score"
              >
                {game.score}
              </p>
            </div>
            <div className="rounded-2xl bg-sun/40 p-3">
              <p className="text-xs font-semibold text-sun-foreground">Gợi ý đã dùng</p>
              <p className="font-display text-3xl font-extrabold text-sun-foreground tabular-nums">
                {game.hintsUsedTotal}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <GameButton tone="plain" onClick={handleRestart} className="px-2 text-sm sm:text-base">
              <RotateCcw aria-hidden /> Chơi lại
            </GameButton>
            <GameButton onClick={onExit} className="px-2 text-sm sm:text-base">
              <Sparkles aria-hidden /> Chọn đề mới
            </GameButton>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function ChatBubble({ message }: { message: Message }) {
  const isPlayer = message.from === "player";
  const isHint = message.from === "hint";
  return (
    <div className={cn("flex animate-bubble-in items-end gap-2", isPlayer ? "justify-end" : "justify-start")}>
      {!isPlayer && <Mascot mood="happy" decorative className="size-8 animate-none" />}
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap",
          isPlayer && "rounded-br-md bg-gradient-primary text-primary-foreground",
          message.from === "bot" && "rounded-bl-md bg-secondary text-foreground",
          isHint && "rounded-bl-md border-2 border-sun bg-sun/25 text-sun-foreground",
        )}
      >
        {!isPlayer && (
          <p className="mb-0.5 flex items-center gap-1 text-xs font-bold opacity-80">
            {isHint ? (
              <>
                <Lightbulb className="size-3.5" aria-hidden /> Gợi ý
              </>
            ) : (
              MASCOT_NAME
            )}
          </p>
        )}
        {message.text}
      </div>
    </div>
  );
}
