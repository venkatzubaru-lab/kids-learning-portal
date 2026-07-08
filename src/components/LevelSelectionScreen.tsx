import { OPERATION_MODES } from "../game/math";
import type { OperationMode } from "../types";

interface LevelSelectionScreenProps {
  onSelectMode: (mode: OperationMode) => void;
  onHome: () => void;
}

export const LevelSelectionScreen = ({ onSelectMode, onHome }: LevelSelectionScreenProps) => (
  <main className="screen levelScreen">
    <div className="screenHeader">
      <button className="navButton" type="button" onClick={onHome}>
        Home
      </button>
      <h1>Choose Level</h1>
      <span className="screenHeader__spacer" />
    </div>

    <section className="levelGrid" aria-label="Math levels">
      {OPERATION_MODES.map((mode) => (
        <button
          className={`levelCard levelCard--${mode.accent}`}
          type="button"
          key={mode.id}
          onClick={() => onSelectMode(mode.id)}
          aria-label={mode.title}
        >
          <span className="levelCard__symbol" aria-hidden="true">
            {mode.symbol}
          </span>
          <span className="levelCard__title">{mode.title}</span>
          <span className="levelCard__sample">{mode.sample}</span>
        </button>
      ))}
    </section>
  </main>
);
