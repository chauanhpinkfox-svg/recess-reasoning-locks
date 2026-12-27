import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

const COLORS = ["bg-coral", "bg-sun", "bg-mint", "bg-sky", "bg-pink", "bg-primary"] as const;

/** Một chùm pháo hoa nổ từ tâm của phần tử cha (cha cần `relative`). */
export function Fireworks({
  className,
  count = 14,
  spread = 64,
  delay = 0,
  repeat = 1,
}: {
  className?: string;
  count?: number;
  spread?: number;
  delay?: number;
  repeat?: number;
}) {
  return (
    <span
      aria-hidden
      data-testid="fireworks"
      className={cn("pointer-events-none absolute top-1/2 left-1/2 z-20", className)}
    >
      {Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2 + (index % 2) * 0.22;
        const distance = spread * (0.6 + 0.4 * (((index * 7) % 5) / 4));
        const style = {
          "--dx": `${Math.round(Math.cos(angle) * distance)}px`,
          "--dy": `${Math.round(Math.sin(angle) * distance)}px`,
          animationDelay: `${delay + (index % 3) * 0.04}s`,
          animationIterationCount: repeat,
        } as CSSProperties;
        return (
          <span
            key={index}
            style={style}
            className={cn(
              "absolute -mt-1 -ml-1 animate-spark rounded-full",
              index % 3 === 0 ? "size-2.5" : "size-2",
              COLORS[index % COLORS.length],
            )}
          />
        );
      })}
    </span>
  );
}
