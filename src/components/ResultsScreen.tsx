import { accuracyPercentText, isPerfectResult } from "../game/math";
import type { GameResult, RocketId } from "../types";
import { Confetti } from "./Confetti";
import { Rocket } from "./Rocket";
import { IconBadge } from "./Stats";

interface ResultsScreenProps {
  result: GameResult;
  selectedRocket: RocketId;
  onPlayAgain: () => void;
  onLevels: () => void;
  onHome: () => void;
}

const ResultStat = ({
  title,
  value,
  icon,
  color
}: {
  title: string;
  value: string | number;
  icon: "check" | "target" | "flame" | "star";
  color: "mint" | "sky" | "coral" | "banana";
}) => (
  <div className="resultStat" aria-label={`${title} ${value}`}>
    <IconBadge icon={icon} color={color} />
    <span className="resultStat__value">{value}</span>
    <span className="resultStat__title">{title}</span>
  </div>
);

export const ResultsScreen = ({
  result,
  selectedRocket,
  onPlayAgain,
  onLevels,
  onHome
}: ResultsScreenProps) => {
  const perfect = isPerfectResult(result.correctAnswers, result.attempts, result.sessionLength);

  return (
    <main className="screen resultsScreen">
      {perfect && <Confetti />}

      <section className="resultsLayout">
        <div className="resultsHero">
          <Rocket designId={selectedRocket} size="hero" boosting />
          <h1>{perfect ? "Perfect!" : "Great Job!"}</h1>
        </div>

        <div className="resultsPanel">
          <div className="resultGrid">
            <ResultStat title="Total Correct" value={result.correctAnswers} icon="check" color="mint" />
            <ResultStat
              title="Accuracy"
              value={accuracyPercentText(result.correctAnswers, result.attempts)}
              icon="target"
              color="sky"
            />
            <ResultStat title="Highest Streak" value={result.highestStreak} icon="flame" color="coral" />
            <ResultStat title="Stars Earned" value={result.starsEarned} icon="star" color="banana" />
          </div>

          <div className="resultActions">
            <button className="primaryButton" type="button" onClick={onPlayAgain}>
              <span className="buttonIcon buttonIcon--restart" aria-hidden="true" />
              Play Again
            </button>
            <div className="splitActions">
              <button className="secondaryButton" type="button" onClick={onLevels}>
                Levels
              </button>
              <button className="secondaryButton" type="button" onClick={onHome}>
                Home
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
