import { ROCKETS } from "../data/rockets";
import type { PlayerProgress, RocketId } from "../types";
import { Rocket } from "./Rocket";
import { IconBadge } from "./Stats";

interface RocketPickerProps {
  progress: PlayerProgress;
  onSelectRocket: (rocket: RocketId) => void;
}

export const RocketPicker = ({ progress, onSelectRocket }: RocketPickerProps) => (
  <section className="rocketPicker" aria-labelledby="rockets-heading">
    <div className="rocketPicker__header">
      <div className="rocketPicker__title">
        <IconBadge icon="rocket" color="banana" />
        <h2 id="rockets-heading">Rockets</h2>
      </div>
      <div className="starCounter starCounter--compact" aria-label={`${progress.totalStars} stars`}>
        <IconBadge icon="star" color="banana" />
        <span>{progress.totalStars}</span>
      </div>
    </div>

    <div className="rocketPicker__grid">
      {ROCKETS.map((rocket) => {
        const unlocked = progress.unlockedRockets.includes(rocket.id);
        const selected = progress.selectedRocket === rocket.id;

        return (
          <button
            className={`rocketOption ${selected ? "rocketOption--selected" : ""}`}
            type="button"
            key={rocket.id}
            disabled={!unlocked}
            onClick={() => onSelectRocket(rocket.id)}
            aria-label={`${rocket.displayName}, ${
              unlocked ? (selected ? "selected" : "unlocked") : `locked until ${rocket.requiredStars} stars`
            }`}
          >
            <span className="rocketOption__visual">
              <Rocket designId={rocket.id} size="mini" dimmed={!unlocked} hiddenLabel />
              {!unlocked && <span className="lockBadge" aria-hidden="true" />}
            </span>
            <span className="rocketOption__name">{rocket.shortName}</span>
            <span className={`rocketOption__status ${unlocked ? "is-ready" : ""}`}>
              {unlocked ? "Ready" : `${rocket.requiredStars} stars`}
            </span>
          </button>
        );
      })}
    </div>
  </section>
);
