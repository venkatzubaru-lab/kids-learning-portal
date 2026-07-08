export type MathOperation = "addition" | "subtraction";
export type OperationMode = MathOperation | "mixed";
export type AnswerFeedback = "correct" | "incorrect" | null;
export type RocketId = "basic" | "red" | "blue" | "gold";

export interface MathQuestion {
  id: string;
  left: number;
  right: number;
  operation: MathOperation;
  answer: number;
  prompt: string;
}

export interface GameResult {
  mode: OperationMode;
  correctAnswers: number;
  attempts: number;
  highestStreak: number;
  starsEarned: number;
  sessionLength: number;
}

export interface PlayerProgress {
  totalQuestionsAnswered: number;
  totalCorrectAnswers: number;
  bestStreak: number;
  totalStars: number;
  unlockedRockets: RocketId[];
  selectedRocket: RocketId;
}

export interface OperationModeInfo {
  id: OperationMode;
  title: string;
  sample: string;
  symbol: string;
  accent: "mint" | "coral" | "violet";
}
