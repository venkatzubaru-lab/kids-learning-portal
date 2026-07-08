import { useMemo } from "react";

interface ConfettiPiece {
  id: number;
  x: number;
  delay: number;
  duration: number;
  size: number;
  rotation: number;
  color: number;
}

const colors = ["#ff6b5c", "#ffd63d", "#5ce0a8", "#5cd1f5", "#8063f5"];

export const Confetti = () => {
  const pieces = useMemo<ConfettiPiece[]>(
    () =>
      Array.from({ length: 90 }, (_, index) => ({
        id: index,
        x: Math.random() * 100,
        delay: Math.random() * 1.2,
        duration: 2.1 + Math.random() * 1.6,
        size: 8 + Math.random() * 10,
        rotation: -240 + Math.random() * 480,
        color: Math.floor(Math.random() * colors.length)
      })),
    []
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          className="confetti__piece"
          key={piece.id}
          style={
            {
              "--confetti-x": `${piece.x}vw`,
              "--confetti-delay": `${piece.delay}s`,
              "--confetti-duration": `${piece.duration}s`,
              "--confetti-size": `${piece.size}px`,
              "--confetti-rotation": `${piece.rotation}deg`,
              "--confetti-color": colors[piece.color]
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
