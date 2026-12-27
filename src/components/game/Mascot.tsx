import type { Mood } from "@/lib/game";
import { cn } from "@/lib/utils";

const MOOD_MOTION: Record<Mood, string> = {
  happy: "animate-bob",
  thinking: "animate-bob",
  surprised: "animate-shake",
  cheer: "animate-jump",
};

const MOOD_LABEL: Record<Mood, string> = {
  happy: "vui vẻ",
  thinking: "đang suy nghĩ",
  surprised: "bất ngờ",
  cheer: "reo mừng",
};

const INK = "var(--mascot-ink)";
const BODY = "var(--mascot-body)";
const BODY_DARK = "var(--mascot-body-dark)";

/** Chú cú đồng hành; biểu cảm đổi theo mood. */
export function Mascot({
  mood = "happy",
  className,
  decorative = false,
}: {
  mood?: Mood;
  className?: string;
  decorative?: boolean;
}) {
  const cheer = mood === "cheer";
  const surprised = mood === "surprised";
  const thinking = mood === "thinking";
  const eyeRadius = surprised ? 17 : 15;

  return (
    <svg
      key={mood}
      viewBox="0 0 120 120"
      data-mood={mood}
      className={cn("shrink-0 overflow-visible", MOOD_MOTION[mood], className)}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": `Cú Soi ${MOOD_LABEL[mood]}` })}
    >
      {/* Chân */}
      <ellipse cx="48" cy="111" rx="9" ry="5" fill="var(--coral)" />
      <ellipse cx="72" cy="111" rx="9" ry="5" fill="var(--coral)" />
      {/* Cánh */}
      <ellipse
        cx="20"
        cy="74"
        rx="11"
        ry="22"
        fill={BODY_DARK}
        transform={cheer ? "rotate(150 24 60)" : "rotate(12 20 74)"}
      />
      <ellipse
        cx="100"
        cy="74"
        rx="11"
        ry="22"
        fill={BODY_DARK}
        transform={cheer ? "rotate(-150 96 60)" : thinking ? "rotate(-125 96 78)" : "rotate(-12 100 74)"}
      />
      {/* Tai và thân */}
      <path d="M28 36 L36 12 L54 32 Z M92 36 L84 12 L66 32 Z" fill={BODY_DARK} />
      <ellipse cx="60" cy="68" rx="40" ry="43" fill={BODY} />
      <ellipse cx="60" cy="86" rx="23" ry="21" fill="var(--mascot-belly)" />
      <path
        d="M50 82 q3 4 6 0 M64 82 q3 4 6 0 M57 92 q3 4 6 0"
        stroke="var(--sun)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Mắt */}
      <circle cx="44" cy="54" r={eyeRadius} fill="white" stroke="var(--sun)" strokeWidth="3" />
      <circle cx="76" cy="54" r={eyeRadius} fill="white" stroke="var(--sun)" strokeWidth="3" />
      {cheer ? (
        <path
          d="M35 57 Q44 45 53 57 M67 57 Q76 45 85 57"
          stroke={INK}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <g transform={thinking ? "translate(4 -5)" : undefined}>
          <circle cx="44" cy="54" r={surprised ? 4.5 : 7} fill={INK} />
          <circle cx="76" cy="54" r={surprised ? 4.5 : 7} fill={INK} />
          {!surprised && (
            <>
              <circle cx="46.5" cy="51.5" r="2.4" fill="white" />
              <circle cx="78.5" cy="51.5" r="2.4" fill="white" />
            </>
          )}
        </g>
      )}
      {thinking && (
        <path d="M31 33 L52 37 M68 31 L90 26" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      )}
      {surprised && (
        <path d="M31 30 Q42 24 52 31 M68 31 Q78 24 89 30" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}
      {/* Mỏ */}
      {surprised || cheer ? (
        <>
          <path d="M52 65 L68 65 L60 71 Z" fill="var(--coral)" />
          <ellipse cx="60" cy="74" rx="6" ry={cheer ? 5 : 6.5} fill={INK} />
        </>
      ) : (
        <path d="M53 65 L67 65 L60 77 Z" fill="var(--coral)" />
      )}
      {/* Nơ */}
      <path d="M60 104 L49 98 L49 110 Z M60 104 L71 98 L71 110 Z" fill="var(--pink)" />
      <circle cx="60" cy="104" r="3" fill="var(--coral)" />
      {/* Phụ kiện theo cảm xúc */}
      {thinking && (
        <g fill="var(--sky)">
          <circle cx="103" cy="30" r="3" />
          <circle cx="110" cy="20" r="4" />
          <circle cx="118" cy="8" r="5.5" />
        </g>
      )}
      {surprised && (
        <g fill="var(--coral)">
          <rect x="104" y="6" width="6" height="18" rx="3" transform="rotate(14 107 15)" />
          <circle cx="103" cy="31" r="3.5" />
        </g>
      )}
      {cheer && (
        <g fill="var(--sun)">
          <path d="M8 22 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" />
          <path d="M112 16 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" />
        </g>
      )}
    </svg>
  );
}
