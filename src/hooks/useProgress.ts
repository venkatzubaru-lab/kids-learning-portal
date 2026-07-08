import { useCallback, useState } from "react";
import { ROCKETS, isRocketId } from "../data/rockets";
import type { PlayerProgress, RocketId } from "../types";

const STORAGE_KEY = "MathRocket.PlayerProgress.v1";

const freshProgress: PlayerProgress = {
  totalQuestionsAnswered: 0,
  totalCorrectAnswers: 0,
  bestStreak: 0,
  totalStars: 0,
  unlockedRockets: ["basic"],
  selectedRocket: "basic"
};

const toSafeInteger = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;

const normalizeProgress = (value: unknown): PlayerProgress => {
  const source = typeof value === "object" && value !== null ? (value as Partial<PlayerProgress>) : {};
  const totalStars = toSafeInteger(source.totalStars);
  const unlocked = new Set<RocketId>(["basic"]);

  if (Array.isArray(source.unlockedRockets)) {
    for (const rocket of source.unlockedRockets) {
      if (isRocketId(rocket)) {
        unlocked.add(rocket);
      }
    }
  }

  for (const rocket of ROCKETS) {
    if (totalStars >= rocket.requiredStars) {
      unlocked.add(rocket.id);
    }
  }

  const selectedRocket = isRocketId(source.selectedRocket) && unlocked.has(source.selectedRocket)
    ? source.selectedRocket
    : "basic";

  return {
    totalQuestionsAnswered: toSafeInteger(source.totalQuestionsAnswered),
    totalCorrectAnswers: toSafeInteger(source.totalCorrectAnswers),
    bestStreak: toSafeInteger(source.bestStreak),
    totalStars,
    unlockedRockets: ROCKETS.filter((rocket) => unlocked.has(rocket.id)).map((rocket) => rocket.id),
    selectedRocket
  };
};

const loadProgress = () => {
  if (typeof window === "undefined") {
    return freshProgress;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return normalizeProgress(stored ? JSON.parse(stored) : freshProgress);
  } catch {
    return freshProgress;
  }
};

const saveProgress = (progress: PlayerProgress) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Progress is helpful but the game still works if storage is unavailable.
  }
};

export const useProgress = () => {
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    const loaded = loadProgress();
    saveProgress(loaded);
    return loaded;
  });

  const updateProgress = useCallback((updater: (current: PlayerProgress) => PlayerProgress) => {
    setProgress((current) => {
      const next = normalizeProgress(updater(current));
      saveProgress(next);
      return next;
    });
  }, []);

  const recordAnswer = useCallback(
    (correct: boolean, currentStreak: number) => {
      updateProgress((current) => {
        const next: PlayerProgress = {
          ...current,
          totalQuestionsAnswered: current.totalQuestionsAnswered + 1
        };

        if (correct) {
          next.totalCorrectAnswers += 1;
          next.totalStars += 1;
          next.bestStreak = Math.max(next.bestStreak, currentStreak);
        }

        return next;
      });
    },
    [updateProgress]
  );

  const selectRocket = useCallback(
    (rocket: RocketId) => {
      updateProgress((current) => {
        if (!current.unlockedRockets.includes(rocket)) {
          return current;
        }

        return {
          ...current,
          selectedRocket: rocket
        };
      });
    },
    [updateProgress]
  );

  const resetProgress = useCallback(() => {
    const reset = normalizeProgress(freshProgress);
    saveProgress(reset);
    setProgress(reset);
  }, []);

  return {
    progress,
    recordAnswer,
    selectRocket,
    resetProgress
  };
};
