import type { PlayerProgress, RocketId } from "../types";
import { Rocket } from "./Rocket";
import { RocketPicker } from "./RocketPicker";
import { IconBadge } from "./Stats";

interface HomeScreenProps {
  progress: PlayerProgress;
  onStart: () => void;
  onStats: () => void;
  onSelectRocket: (rocket: RocketId) => void;
}

export const HomeScreen = ({ progress, onStart, onStats, onSelectRocket }: HomeScreenProps) => (
  <main className="screen homeScreen">
    <div className="homeLayout">
      <section className="homeHero" aria-label="Math Rocket">
        <Rocket designId={progress.selectedRocket} size="hero" />
        <h1>Math Rocket</h1>
        <div className="starCounter" aria-label={`${progress.totalStars} stars`}>
          <IconBadge icon="star" color="banana" />
          <span>{progress.totalStars}</span>
        </div>
      </section>

      <section className="homeActions" aria-label="Home actions">
        <button className="primaryButton primaryButton--large" type="button" onClick={onStart}>
          <span className="buttonIcon buttonIcon--play" aria-hidden="true" />
          Start
        </button>
        <button className="secondaryButton" type="button" onClick={onStats}>
          <IconBadge icon="target" color="sky" />
          Parent Stats
        </button>
        <RocketPicker progress={progress} onSelectRocket={onSelectRocket} />
      </section>
    </div>
  </main>
);
