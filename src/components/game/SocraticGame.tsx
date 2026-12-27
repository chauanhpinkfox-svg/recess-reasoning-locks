import { Lightbulb, Lock, LockOpen, RotateCcw, Send, Sparkles, Trophy } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  GAME_TITLE,
  HINT_COST,
  INTRO_MESSAGE,
  LEVEL_TOPIC,
  STAGES,
  START_SCORE,
  canAffordHint,
  initialState,
  isFinished,
  rankFor,
  requestHint,
  submitAnswer,
  type GameState,
  type Turn,
} from "@/lib/game";
import { cn } from "@/lib/utils";

type Message = { id: number; from: "bot" | "player" | "hint"; text: string };

const REPLY_DELAY_MS = 750;

const LOCK_STYLES = [
  "bg-coral text-coral-foreground border-coral",
  "bg-sun text-sun-foreground border-sun",
  "bg-mint text-mint-foreground border-mint",
] as const;

const openingMessages = (): Message[] => [
  { id: 1, from: "bot", text: INTRO_MESSAGE },
  { id: 2, from: "bot", text: STAGES[0]?.question ?? "" },
];

export function SocraticGame() {
  const [game, setGame] = useState<GameState>(initialState);
  const [messages, setMessages] = useState<Message[]>(openingMessages);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const nextId = useRef(3);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const finished = isFinished(game);
  const stage = STAGES[game.unlocked];
  const rank = rankFor(game.score);
  const scorePercent = Math.max(0, Math.min(100, (game.score / START_SCORE) * 100));

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const push = (from: Message["from"], texts: string[]) =>
    setMessages((prev) => [...prev, ...texts.map((text) => ({ id: nextId.current++, from, text }))]);

  const playTurn = (turn: Turn, from: "bot" | "hint") => {
    setThinking(true);
    timer.current = setTimeout(() => {
      setGame(turn.state);
      push(from, turn.replies);
      setThinking(false);
      if (isFinished(turn.state)) setResultOpen(true);
      else inputRef.current?.focus();
    }, REPLY_DELAY_MS);
  };

  const handleSend = (event?: FormEvent) => {
    event?.preventDefault();
    const answer = draft.trim();
    if (!answer || thinking || finished) return;
    push("player", [answer]);
    setDraft("");
    playTurn(submitAnswer(game, answer), "bot");
  };

  const handleHint = () => {
    if (thinking || !canAffordHint(game)) return;
    push("player", ["Cho mình xin một gợi ý."]);
    playTurn(requestHint(game), "hint");
  };

  const handleRestart = () => {
    if (timer.current) clearTimeout(timer.current);
    nextId.current = 3;
    setGame(initialState());
    setMessages(openingMessages());
    setDraft("");
    setThinking(false);
    setResultOpen(false);
  };

  return (
    <main className="mx-auto flex h-dvh w-full max-w-2xl flex-col gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-5">
      <header className="shrink-0 space-y-3">
        <ol className="flex items-stretch justify-center gap-2 sm:gap-3" aria-label="Tiến độ mở khóa">
          {STAGES.map((item, index) => {
            const open = index < game.unlocked;
            const current = index === game.unlocked;
            const Icon = open ? LockOpen : Lock;
            return (
              <li
                key={item.name}
                data-testid={`lock-${index + 1}`}
                data-open={open}
                aria-label={`${item.name}: ${open ? "đã mở" : "đang khóa"}`}
                className={cn(
                  "flex min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl border-2 px-2.5 py-2.5 transition-colors duration-500 sm:justify-start sm:px-3",
                  open
                    ? cn(LOCK_STYLES[index], "shadow-soft")
                    : "border-dashed border-border bg-card/70 text-muted-foreground",
                  current && "border-solid border-primary/50",
                )}
              >
                <Icon
                  key={open ? "open" : "closed"}
                  className={cn("size-5 shrink-0 sm:size-6", open && "animate-lock-pop")}
                  aria-hidden
                />
                <div className="min-w-0 leading-tight">
                  <p className="font-display text-base font-bold">{item.name}</p>
                  <p className="hidden truncate text-xs opacity-80 sm:block">{item.skill}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="text-center">
          <h1 className="font-display text-xl leading-tight font-extrabold text-balance sm:text-3xl">
            <span className="bg-gradient-primary bg-clip-text text-transparent">{GAME_TITLE}</span>
          </h1>
        </div>

        <section className="rounded-2xl border bg-card p-3 shadow-soft sm:p-4">
          <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
            Màn 1 · Đề bài
          </p>
          <h2 className="mt-0.5 font-display text-base leading-snug font-bold sm:text-lg">
            {LEVEL_TOPIC}
          </h2>

          <div className="mt-3">
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">Điểm Tự Chủ</span>
              <span className="font-display text-lg font-extrabold tabular-nums" data-testid="score">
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
              className="mt-1 h-3 overflow-hidden rounded-full bg-muted"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[width,background-color] duration-500 ease-out",
                  game.score > 60 ? "bg-mint" : game.score > 30 ? "bg-sun" : "bg-coral",
                )}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
          </div>
        </section>
      </header>

      <section
        aria-label="Khung trò chuyện"
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border bg-card/80 shadow-soft backdrop-blur-sm"
      >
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
            <div className="flex animate-bubble-in items-center gap-1.5 rounded-2xl rounded-bl-md bg-secondary px-4 py-3 w-fit">
              <span className="sr-only">Socrates đang suy nghĩ…</span>
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="size-2 animate-dot rounded-full bg-primary"
                  style={{ animationDelay: `${dot * 0.15}s` }}
                />
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {finished ? (
          <div className="grid grid-cols-2 gap-2 border-t bg-card p-3">
            <Button
              variant="outline"
              className="h-11 rounded-xl font-semibold"
              onClick={() => setResultOpen(true)}
            >
              <Trophy aria-hidden /> Xem kết quả
            </Button>
            <Button
              className="h-11 rounded-xl bg-gradient-primary font-semibold shadow-pop"
              onClick={handleRestart}
            >
              <RotateCcw aria-hidden /> Chơi lại
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-2 border-t bg-card p-3">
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
              placeholder={stage ? `${stage.name}: ${stage.skill}. Nhập câu trả lời…` : ""}
              className="w-full resize-none rounded-xl border-2 border-input bg-background px-3 py-2 text-base outline-hidden transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-2">
              <Button
                type="submit"
                disabled={!draft.trim() || thinking}
                className="h-11 rounded-xl bg-gradient-primary text-base font-semibold shadow-pop transition-transform active:translate-y-0.5"
              >
                <Send aria-hidden /> Gửi
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleHint}
                disabled={thinking || !canAffordHint(game)}
                className="h-11 rounded-xl border-2 border-sun bg-sun/25 text-sm font-semibold text-sun-foreground hover:bg-sun/50 hover:text-sun-foreground sm:text-base"
              >
                <Lightbulb aria-hidden /> Xin gợi ý (-{HINT_COST} điểm)
              </Button>
            </div>
            {!canAffordHint(game) && (
              <p className="text-center text-xs text-muted-foreground">
                Bạn không còn đủ điểm để xin gợi ý. Hãy tự mình suy luận tiếp nhé!
              </p>
            )}
          </form>
        )}
      </section>

      <Dialog open={resultOpen} onOpenChange={setResultOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-3xl border-2 border-primary/20 bg-card p-6 text-center sm:rounded-3xl">
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-soft">
            <Trophy className="size-10 animate-lock-pop" aria-hidden />
          </div>
          <DialogHeader className="items-center sm:text-center">
            <DialogTitle className="font-display text-2xl font-extrabold">
              Chúc mừng! Bạn đã phá cả 3 ổ khóa
            </DialogTitle>
            <DialogDescription>Cánh cửa mê cung màn 1 đã mở ra.</DialogDescription>
          </DialogHeader>

          <div className="rounded-2xl bg-secondary p-4">
            <p className="text-xs font-semibold tracking-wide text-secondary-foreground uppercase">
              Danh hiệu
            </p>
            <p
              className="mt-1 flex items-center justify-center gap-1.5 font-display text-2xl font-extrabold text-primary"
              data-testid="rank-title"
            >
              <Sparkles className="size-5 shrink-0" aria-hidden />
              {rank.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{rank.note}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-mint/30 p-3">
              <p className="text-xs font-medium text-mint-foreground">Điểm Tự Chủ còn lại</p>
              <p
                className="font-display text-3xl font-extrabold text-mint-foreground tabular-nums"
                data-testid="final-score"
              >
                {game.score}
              </p>
            </div>
            <div className="rounded-2xl bg-sun/30 p-3">
              <p className="text-xs font-medium text-sun-foreground">Gợi ý đã dùng</p>
              <p className="font-display text-3xl font-extrabold text-sun-foreground tabular-nums">
                {game.hintsUsedTotal}
              </p>
            </div>
          </div>

          <Button
            onClick={handleRestart}
            className="h-12 rounded-xl bg-gradient-primary text-base font-semibold shadow-pop"
          >
            <RotateCcw aria-hidden /> Chơi lại màn 1
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function ChatBubble({ message }: { message: Message }) {
  const isPlayer = message.from === "player";
  const isHint = message.from === "hint";
  return (
    <div className={cn("flex animate-bubble-in", isPlayer ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap",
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
              "Socrates"
            )}
          </p>
        )}
        {message.text}
      </div>
    </div>
  );
}
