export type AppSlug = "math-rocket" | "food-fractions" | "emotion-faces" | "time-learning-clock";

export type Reward = {
  threshold: number;
  label: string;
};

export type LearningApp = {
  id: AppSlug;
  slug: AppSlug;
  name: string;
  shortName: string;
  description: string;
  category: string;
  icon: string;
  accent: string;
  gradient: string;
  sessionLength: number;
  rewards: Reward[];
};

export type ChildProfile = {
  id: string;
  parent_id: string;
  name: string;
  avatar_color?: string | null;
  avatar_icon?: string | null;
  birth_year: number | null;
  created_at?: string;
};

export type AppProgress = {
  id: string;
  parent_id: string;
  child_id: string;
  app_id: AppSlug;
  scores: number[];
  best_score: number;
  total_score: number;
  stars: number;
  current_streak: number;
  best_streak: number;
  unlocked_rewards: string[];
  completed_sessions: number;
  last_played_at: string | null;
  metadata: Record<string, unknown>;
};

export type SessionSaveInput = {
  childId: string;
  appId: AppSlug;
  score: number;
  stars: number;
  streak: number;
  rewardsUnlocked: string[];
  questionsCorrect: number;
  questionsAttempted: number;
  durationSeconds: number;
  metadata?: Record<string, unknown>;
};
