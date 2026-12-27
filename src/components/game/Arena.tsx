import { useEffect, useState } from "react";

import { PlayScreen } from "@/components/game/PlayScreen";
import { HomeScreen, SetupScreen } from "@/components/game/StartScreen";
import type { ModeId } from "@/lib/game";

type Screen =
  | { name: "home" }
  | { name: "setup"; mode: ModeId }
  | { name: "play"; mode: ModeId; topic: string };

export function Arena() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

  if (screen.name === "play") {
    return (
      <PlayScreen
        mode={screen.mode}
        topic={screen.topic}
        onExit={() => setScreen({ name: "setup", mode: screen.mode })}
      />
    );
  }
  if (screen.name === "setup") {
    return (
      <SetupScreen
        mode={screen.mode}
        onBack={() => setScreen({ name: "home" })}
        onStart={(topic) => setScreen({ name: "play", mode: screen.mode, topic })}
      />
    );
  }
  return <HomeScreen onPick={(mode) => setScreen({ name: "setup", mode })} />;
}
