import { forwardRef, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

const TONES = {
  primary: "bg-gradient-primary text-primary-foreground edge-primary",
  sun: "bg-sun text-sun-foreground edge-sun",
  mint: "bg-mint text-mint-foreground edge-mint",
  plain: "bg-card text-foreground border-2 border-border edge-plain",
} as const;

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof TONES };

/** Nút 3D bo tròn kiểu game mobile: lún xuống khi bấm. */
export const GameButton = forwardRef<HTMLButtonElement, Props>(function GameButton(
  { tone = "primary", className, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "btn-3d mb-[5px] inline-flex h-12 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 font-display text-base font-bold whitespace-nowrap outline-hidden select-none focus-visible:ring-3 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
});
