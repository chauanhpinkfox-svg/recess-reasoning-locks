import { Check, Crown, Flame, Lock, Repeat2, type LucideIcon } from "lucide-react";
import { Fragment } from "react";

import { Fireworks } from "@/components/game/Fireworks";
import { LEVELS } from "@/lib/game";
import { cn } from "@/lib/utils";

const LEVEL_LOOK: readonly { icon: LucideIcon; passed: string; text: string }[] = [
  { icon: Flame, passed: "bg-gradient-sunset text-coral-foreground edge-coral", text: "text-coral-foreground" },
  { icon: Repeat2, passed: "bg-gradient-ocean text-sky-foreground edge-sky", text: "text-sky-foreground" },
  { icon: Crown, passed: "bg-gradient-candy text-primary-foreground edge-primary", text: "text-primary" },
];

/** Bản đồ hành trình 3 level: ngang trên điện thoại, dọc trên màn hình rộng. */
export function JourneyMap({
  unlocked,
  burst,
  className,
}: {
  unlocked: number;
  /** Level vừa vượt qua (để bắn pháo hoa) và số thứ tự lần bắn. */
  burst: { level: number; id: number } | null;
  className?: string;
}) {
  return (
    <ol
      aria-label="Bản đồ hành trình"
      className={cn("flex items-start md:flex-col md:items-stretch", className)}
    >
      {LEVELS.map((level, index) => {
        const look = LEVEL_LOOK[index];
        if (!look) return null;
        const passed = index < unlocked;
        const current = index === unlocked;
        const Icon = look.icon;
        const status = passed ? "đã vượt qua" : current ? "đang chơi" : "chưa mở";
        return (
          <Fragment key={level.name}>
            {index > 0 && (
              <li
                aria-hidden
                className="mt-6 h-2 min-w-3 flex-1 overflow-hidden rounded-full bg-card/80 md:mt-0 md:ml-6 md:h-6 md:w-2 md:flex-none"
              >
                <div
                  className={cn(
                    "size-full origin-left rounded-full bg-gradient-primary transition-transform duration-700 md:origin-top",
                    index <= unlocked ? "scale-100" : "scale-x-0 md:scale-x-100 md:scale-y-0",
                  )}
                />
              </li>
            )}
            <li
              data-testid={`level-${index + 1}`}
              data-state={passed ? "passed" : current ? "current" : "locked"}
              aria-label={`Level ${index + 1} ${level.name}: ${status}`}
              className="flex w-20 shrink-0 flex-col items-center gap-1 text-center md:w-auto md:flex-row md:gap-3 md:text-left"
            >
              <div
                className={cn(
                  "relative flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-card transition-colors duration-500",
                  passed && cn(look.passed, "btn-3d"),
                  current && "animate-glow-pulse bg-card text-primary",
                  !passed && !current && "bg-muted text-muted-foreground",
                )}
              >
                <Icon
                  key={passed ? "passed" : "pending"}
                  className={cn("size-7", passed && "animate-lock-pop")}
                  aria-hidden
                />
                {passed && (
                  <span className="absolute -right-1.5 -bottom-1.5 flex size-6 items-center justify-center rounded-full border-2 border-card bg-mint text-mint-foreground">
                    <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
                  </span>
                )}
                {!passed && !current && (
                  <span className="absolute -right-1.5 -bottom-1.5 flex size-6 items-center justify-center rounded-full border-2 border-card bg-muted-foreground text-card">
                    <Lock className="size-3" strokeWidth={3} aria-hidden />
                  </span>
                )}
                {burst?.level === index && <Fireworks key={burst.id} spread={70} />}
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                  Level {index + 1}
                </p>
                <p
                  className={cn(
                    "font-display text-sm font-extrabold md:text-lg",
                    passed ? look.text : current ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {level.name}
                </p>
              </div>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
