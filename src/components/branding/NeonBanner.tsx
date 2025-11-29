import { AppIcon } from "./Icon";
import "./NeonBanner.css";

interface NeonBannerProps {
  className?: string;
}

export function NeonBanner({ className = "" }: NeonBannerProps) {
  return (
    <div className={`neon-banner ${className}`}>
      <div className="neon-border">
        <div className="neon-inner">
          <div className="neon-grid" />
          <div className="neon-icon">
            <div className="neon-icon-glow" />
            <AppIcon size={140} />
          </div>
          <div className="neon-text">
            <h1>Entropy&apos;s Edge</h1>
            <div className="neon-subtitle">
              <span className="caret">{">"}</span>
              <h2>SCIFI GRAPH PROTOCOL</h2>
            </div>
            <div className="gradient-line" />
            <div className="neon-status">
              <span>[Sys: Online]</span>
              <span>[Ver: 2.5.0]</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
