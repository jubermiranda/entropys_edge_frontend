import "./LocationTransition.css";

interface LocationTransitionProps {
  target: string;
  onComplete: () => void;
}

export function LocationTransition({ target, onComplete }: LocationTransitionProps) {
  return (
    <div className="location-transition" onAnimationEnd={onComplete}>
      <div className="noise" />
      <div className="scanline" />
      <div className="glitch-label">
        <span>jumping to {target.toLowerCase()}...</span>
      </div>
    </div>
  );
}
