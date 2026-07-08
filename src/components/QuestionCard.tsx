import type { AnswerFeedback, MathQuestion } from "../types";

interface QuestionCardProps {
  question: MathQuestion;
  feedback: AnswerFeedback;
  showStarBurst: boolean;
  errorAnimationID: number;
}

const starPositions = [
  ["-78px", "-42px"],
  ["-44px", "32px"],
  ["0px", "-64px"],
  ["38px", "42px"],
  ["76px", "-24px"],
  ["-16px", "58px"],
  ["58px", "4px"],
  ["-62px", "0px"]
];

export const QuestionCard = ({
  question,
  feedback,
  showStarBurst,
  errorAnimationID
}: QuestionCardProps) => (
  <div
    className={[
      "questionCard",
      feedback === "correct" ? "questionCard--correct" : "",
      feedback === "incorrect" ? "questionCard--incorrect" : ""
    ].join(" ")}
    style={{ "--shake-key": errorAnimationID } as React.CSSProperties}
    aria-label={`${question.left} ${question.operation === "addition" ? "plus" : "minus"} ${
      question.right
    } equals question mark`}
  >
    <div className="questionCard__prompt">{question.prompt}</div>
    {showStarBurst && (
      <div className="starBurst" aria-hidden="true">
        {starPositions.map(([x, y], index) => (
          <span
            className={`starBurst__star ${index % 2 === 0 ? "is-large" : ""}`}
            key={`${x}-${y}`}
            style={{ transform: `translate(${x}, ${y})` }}
          />
        ))}
      </div>
    )}
  </div>
);
