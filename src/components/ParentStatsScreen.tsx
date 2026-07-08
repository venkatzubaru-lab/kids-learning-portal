import { ROCKETS } from "../data/rockets";
import { accuracyPercentText } from "../game/math";
import type { PlayerProgress } from "../types";
import { Rocket } from "./Rocket";
import { IconBadge } from "./Stats";

interface ParentStatsScreenProps {
  progress: PlayerProgress;
  onResetProgress: () => void;
  onHome: () => void;
}

const ParentStat = ({
  title,
  value,
  icon,
  color
}: {
  title: string;
  value: string | number;
  icon: "number" | "target" | "flame" | "star";
  color: "sky" | "mint" | "coral" | "banana";
}) => (
  <div className="parentStat" aria-label={`${title} ${value}`}>
    <IconBadge icon={icon} color={color} />
    <span className="parentStat__value">{value}</span>
    <span className="parentStat__title">{title}</span>
  </div>
);

export const ParentStatsScreen = ({
  progress,
  onResetProgress,
  onHome
}: ParentStatsScreenProps) => {
  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset local progress? This clears stars, stats, streaks, and unlocked rockets on this device."
    );

    if (confirmed) {
      onResetProgress();
    }
  };

  return (
    <main className="screen parentStatsScreen">
      <div className="screenHeader screenHeader--wide">
        <button className="navButton" type="button" onClick={onHome}>
          Home
        </button>
        <h1>Parent Stats</h1>
        <span className="screenHeader__spacer" />
      </div>

      <section className="parentStatsGrid" aria-label="Parent statistics">
        <ParentStat
          title="Total Questions"
          value={progress.totalQuestionsAnswered}
          icon="number"
          color="sky"
        />
        <ParentStat
          title="Overall Accuracy"
          value={accuracyPercentText(progress.totalCorrectAnswers, progress.totalQuestionsAnswered)}
          icon="target"
          color="mint"
        />
        <ParentStat title="Best Streak" value={progress.bestStreak} icon="flame" color="coral" />
        <ParentStat title="Total Stars" value={progress.totalStars} icon="star" color="banana" />
      </section>

      <section className="unlockSection" aria-labelledby="rocket-unlocks">
        <h2 id="rocket-unlocks">Rocket Unlocks</h2>
        <div className="unlockList">
          {ROCKETS.map((rocket) => {
            const unlocked = progress.unlockedRockets.includes(rocket.id);

            return (
              <div className="unlockRow" key={rocket.id} aria-label={`${rocket.displayName}, ${unlocked ? "unlocked" : "locked"}`}>
                <Rocket designId={rocket.id} size="mini" dimmed={!unlocked} hiddenLabel />
                <div className="unlockRow__text">
                  <span className="unlockRow__name">{rocket.displayName}</span>
                  <span className={`unlockRow__status ${unlocked ? "is-ready" : ""}`}>
                    {unlocked ? "Unlocked" : `${rocket.requiredStars} stars`}
                  </span>
                </div>
                <span className={`statusMark ${unlocked ? "statusMark--check" : "statusMark--lock"}`} aria-hidden="true" />
              </div>
            );
          })}
        </div>
      </section>

      <button className="dangerButton" type="button" onClick={handleReset}>
        Reset Progress
      </button>
    </main>
  );
};
