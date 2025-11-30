import "./endgame.css";
import { Activity, AlertTriangle, ArrowRight, Flame, ShieldOff } from "lucide-react";

export function GameOver({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="endgame-overlay">
      <div className="endgame-card danger">
        <div className="endgame-header">
          <div>
            <h2 className="text-3xl font-display text-white">MISSION FAILURE</h2>
            <p className="muted small">Combustível instável. Reator em overload.</p>
          </div>
          <div className="endgame-badge danger">
            <AlertTriangle size={16} />
            CRITICAL
          </div>
        </div>

        <div className="endgame-metrics">
          <div className="endgame-metric">
            <div className="muted small">Core Status</div>
            <div className="flex items-center gap-2 text-red-300">
              <ShieldOff size={16} /> Overload
            </div>
          </div>
          <div className="endgame-metric">
            <div className="muted small">Power Output</div>
            <div className="flex items-center gap-2 text-red-300">
              <Flame size={16} /> ---
            </div>
          </div>
          <div className="endgame-metric">
            <div className="muted small">Stability</div>
            <div className="flex items-center gap-2 text-orange-300">
              <Activity size={16} /> Volatile
            </div>
          </div>
        </div>

        <div className="endgame-logs" style={{ marginTop: 20 }}>
          <div className="text-red-300">[WARN] Reactor breached containment lattice.</div>
          <div className="text-red-200">[WARN] Entropy surge detected across graph cores.</div>
          <div className="text-orange-200">[SYS] Emergency shutdown initialized.</div>
          <div className="text-rose-200">&gt; Mission failed. Debrief with engineering.</div>
        </div>

        <div className="endgame-actions">
          <button className="game-start-button" onClick={onRetry}>
            Retry <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
