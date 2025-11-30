import { useEffect, useState } from "react";
import "./WarpLoader.css";

interface WarpLoaderProps {
  onComplete?: () => void;
}

export function WarpLoader({ onComplete }: WarpLoaderProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let current = 0;
    const timer = setInterval(() => {
      // TODO: restore slower cadence after tests
      const jitter = Math.random() * 5;
      const boost = Math.random() > 0.7 ? Math.random() * 10 : 0;
      current = Math.min(100, current + jitter + boost);
      setProgress(prev => Math.max(prev, current));
      if (current >= 100) {
        clearInterval(timer);
        setTimeout(() => onComplete?.(), 300);
      }
    }, 80);
    return () => clearInterval(timer);
  }, [onComplete]);

  const status =
    progress < 30 ? "Initializing Drive..." :
    progress < 70 ? "Compressing Space-Time..." :
    progress < 90 ? "Stabilizing Entropy..." :
    "Arrival Imminent";

  return (
    <div className="warp-overlay">
      <div className="warp-bg" />
      <div className="warp-stars" />
      <div className="warp-core" />
      <div className="warp-content">
        <div className="warp-ship">
          <div className="engine-glow" />
          <svg width="120" height="80" viewBox="0 0 100 80" fill="none">
            <path d="M50 0 L90 60 L50 50 L10 60 Z" fill="#1F2937" stroke="#EC4899" strokeWidth="2" />
            <path d="M50 0 L70 60 L50 70 L30 60 Z" fill="#111827" />
            <path d="M50 10 L50 60" stroke="#7C3AED" strokeWidth="2" />
            <circle cx="50" cy="35" r="3" fill="#22D3EE" />
          </svg>
        </div>
        <div className="warp-text">
          <h2>{status}</h2>
          <p>DESTINATION: SECTOR 7G</p>
        </div>
        <div className="warp-progress">
          <div className="warp-bar">
            <div className="warp-fill" style={{ width: `${progress}%` }}>
              <div className="warp-tip" />
            </div>
            <div className="warp-grid" />
          </div>
          <div className="warp-metrics">
            <span>WARP_CORE_TEMP: {Math.floor(3000 + progress * 20)}K</span>
            <span>{Math.floor(progress)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
