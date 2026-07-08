type AnswerButtonState = "normal" | "correct" | "incorrect" | "disabled";

interface AnswerGridProps {
  answers: number[];
  selectedAnswer: number | null;
  correctAnswer: number;
  attemptedWrongAnswers: number[];
  feedback: "correct" | "incorrect" | null;
  isResolving: boolean;
  onSelectAnswer: (answer: number) => void;
}

const stateForAnswer = ({
  answer,
  selectedAnswer,
  correctAnswer,
  attemptedWrongAnswers,
  feedback,
  isResolving
}: Omit<AnswerGridProps, "answers" | "onSelectAnswer"> & { answer: number }): AnswerButtonState => {
  if (selectedAnswer === answer && feedback === "correct") {
    return "correct";
  }

  if (selectedAnswer === answer && feedback === "incorrect") {
    return "incorrect";
  }

  if (isResolving || attemptedWrongAnswers.includes(answer)) {
    return answer === correctAnswer && feedback === "correct" ? "correct" : "disabled";
  }

  return "normal";
};

export const AnswerGrid = ({
  answers,
  selectedAnswer,
  correctAnswer,
  attemptedWrongAnswers,
  feedback,
  isResolving,
  onSelectAnswer
}: AnswerGridProps) => (
  <div className="answerGrid">
    {answers.map((answer) => {
      const state = stateForAnswer({
        answer,
        selectedAnswer,
        correctAnswer,
        attemptedWrongAnswers,
        feedback,
        isResolving
      });

      return (
        <button
          className={`answerButton answerButton--${state}`}
          type="button"
          key={answer}
          disabled={state === "disabled"}
          onClick={() => onSelectAnswer(answer)}
          aria-label={`Answer ${answer}`}
        >
          {answer}
        </button>
      );
    })}
  </div>
);
