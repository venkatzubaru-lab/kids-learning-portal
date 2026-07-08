import type { MathOperation, MathQuestion, OperationMode, OperationModeInfo } from "../types";

export const SESSION_LENGTH = 20;

export const OPERATION_MODES: OperationModeInfo[] = [
  {
    id: "addition",
    title: "Addition",
    sample: "3 + 2",
    symbol: "+",
    accent: "mint"
  },
  {
    id: "subtraction",
    title: "Subtraction",
    sample: "8 - 4",
    symbol: "-",
    accent: "coral"
  },
  {
    id: "mixed",
    title: "Mixed",
    sample: "7 + 1",
    symbol: "+/-",
    accent: "violet"
  }
];

const randomInt = (minimum: number, maximum: number) =>
  Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;

const makeId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export const shuffle = <T,>(items: T[]) => {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(0, index);
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
};

export const randomOperation = (mode: OperationMode): MathOperation => {
  if (mode === "mixed") {
    return Math.random() < 0.5 ? "addition" : "subtraction";
  }

  return mode;
};

export const makeQuestion = (mode: OperationMode): MathQuestion => {
  const operation = randomOperation(mode);

  if (operation === "addition") {
    const left = randomInt(0, 10);
    const right = randomInt(0, 10 - left);
    const answer = left + right;

    return {
      id: makeId(),
      left,
      right,
      operation,
      answer,
      prompt: `${left} + ${right} = ?`
    };
  }

  const left = randomInt(0, 10);
  const right = randomInt(0, left);
  const answer = left - right;

  return {
    id: makeId(),
    left,
    right,
    operation,
    answer,
    prompt: `${left} - ${right} = ?`
  };
};

export const makeAnswers = (correctAnswer: number) => {
  const options = new Set<number>([correctAnswer]);
  const nearbyOffsets = shuffle([-3, -2, -1, 1, 2, 3, -4, 4]);

  for (const offset of nearbyOffsets) {
    if (options.size >= 4) {
      break;
    }

    const candidate = correctAnswer + offset;
    if (candidate >= 0 && candidate <= 10) {
      options.add(candidate);
    }
  }

  while (options.size < 4) {
    options.add(randomInt(0, 10));
  }

  return shuffle(Array.from(options));
};

export const accuracyPercentText = (correctAnswers: number, attempts: number) => {
  if (attempts <= 0) {
    return "0%";
  }

  return `${Math.round((correctAnswers / attempts) * 100)}%`;
};

export const isPerfectResult = (correctAnswers: number, attempts: number, sessionLength: number) =>
  correctAnswers === sessionLength && attempts === sessionLength;
