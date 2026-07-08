import { getRocket } from "../data/rockets";
import type { RocketId } from "../types";

interface RocketProps {
  designId: RocketId;
  size?: "hero" | "game" | "mini";
  boosting?: boolean;
  dimmed?: boolean;
  hiddenLabel?: boolean;
}

export const Rocket = ({
  designId,
  size = "game",
  boosting = false,
  dimmed = false,
  hiddenLabel = false
}: RocketProps) => {
  const design = getRocket(designId);

  return (
    <div
      className={[
        "rocket",
        `rocket--${size}`,
        boosting ? "rocket--boosting" : "",
        dimmed ? "rocket--dimmed" : ""
      ].join(" ")}
      style={
        {
          "--rocket-body-start": design.bodyStart,
          "--rocket-body-end": design.bodyEnd,
          "--rocket-fin": design.finColor,
          "--rocket-nose": design.noseColor
        } as React.CSSProperties
      }
      aria-label={hiddenLabel ? undefined : design.displayName}
      aria-hidden={hiddenLabel}
    >
      <div className="rocket__float">
        <div className="rocket__flame" />
        <div className="rocket__fin rocket__fin--left" />
        <div className="rocket__fin rocket__fin--right" />
        <div className="rocket__body" />
        <div className="rocket__nose" />
        <div className="rocket__window" />
      </div>
    </div>
  );
};
