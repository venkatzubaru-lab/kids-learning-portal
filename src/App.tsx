import { GameScreen } from "./components/GameScreen";
import { HomeScreen } from "./components/HomeScreen";
import { LevelSelectionScreen } from "./components/LevelSelectionScreen";
import { ParentStatsScreen } from "./components/ParentStatsScreen";
import { useProgress } from "./hooks/useProgress";
import type { OperationMode } from "./types";
import { useState } from "react";

type AppRoute =
  | { screen: "home" }
  | { screen: "levels" }
  | { screen: "game"; mode: OperationMode }
  | { screen: "stats" };

export const App = () => {
  const [route, setRoute] = useState<AppRoute>({ screen: "home" });
  const { progress, recordAnswer, selectRocket, resetProgress } = useProgress();

  if (route.screen === "levels") {
    return (
      <LevelSelectionScreen
        onHome={() => setRoute({ screen: "home" })}
        onSelectMode={(mode) => setRoute({ screen: "game", mode })}
      />
    );
  }

  if (route.screen === "game") {
    return (
      <GameScreen
        key={route.mode}
        mode={route.mode}
        selectedRocket={progress.selectedRocket}
        recordAnswer={recordAnswer}
        onHome={() => setRoute({ screen: "home" })}
        onLevels={() => setRoute({ screen: "levels" })}
      />
    );
  }

  if (route.screen === "stats") {
    return (
      <ParentStatsScreen
        progress={progress}
        onResetProgress={resetProgress}
        onHome={() => setRoute({ screen: "home" })}
      />
    );
  }

  return (
    <HomeScreen
      progress={progress}
      onStart={() => setRoute({ screen: "levels" })}
      onStats={() => setRoute({ screen: "stats" })}
      onSelectRocket={selectRocket}
    />
  );
};
