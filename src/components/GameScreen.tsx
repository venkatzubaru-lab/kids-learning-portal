import { useGameSession } from "../hooks/useGameSession";
import type { OperationMode, RocketId } from "../types";
import { AnswerGrid } from "./AnswerGrid";
import { QuestionCard } from "./QuestionCard";
import { ResultsScreen } from "./ResultsScreen";
import { Rocket } from "./Rocket";
import { TopStatsBar } from "./Stats";

interface GameScreenProps {
  mode: OperationMode;
  selectedRocket: RocketId;
  recordAnswer: (correct: boolean, currentStreak: number) => void;
  onHome: () => void;
  onLevels: () => void;
}

export const GameScreen = ({
  mode,
  selectedRocket,
  recordAnswer,
  onHome,
  onLevels
}: GameScreenProps) => {
  const { state, selectAnswer, restart, questionsRemaining, sessionLength } = useGameSession(
    mode,
    recordAnswer
  );

  if (state.result) {
    return (
      <ResultsScreen
        result={state.result}
        selectedRocket={selectedRocket}
        onPlayAgain={restart}
        onLevels={onLevels}
        onHome={onHome}
      />
    );
  }

  return (
    <main className="screen gameScreen">
      <div className="gameChrome">
        <button className="navButton" type="button" onClick={onLevels}>
          Levels
        </button>
        <button className="navButton" type="button" onClick={onHome}>
          Home
        </button>
      </div>

      <TopStatsBar
        score={state.score}
        streak={state.streak}
        remaining={questionsRemaining}
        completed={state.questionsCompleted}
        total={sessionLength}
      />

      <section className="gameLayout">
        <div className="gameRocket">
          <Rocket designId={selectedRocket} size="game" boosting={state.feedback === "correct"} />
        </div>

        <div className="gamePractice">
          <QuestionCard
            question={state.currentQuestion}
            feedback={state.feedback}
            showStarBurst={state.showStarBurst}
            errorAnimationID={state.errorAnimationID}
          />
          <AnswerGrid
            answers={state.answers}
            selectedAnswer={state.selectedAnswer}
            correctAnswer={state.currentQuestion.answer}
            attemptedWrongAnswers={state.attemptedWrongAnswers}
            feedback={state.feedback}
            isResolving={state.isResolving}
            onSelectAnswer={selectAnswer}
          />
        </div>
      </section>
    </main>
  );
};
