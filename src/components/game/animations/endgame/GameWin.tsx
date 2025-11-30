import "./endgame.css";
import { ArrowRight, CheckCircle, Shield, Sparkles, Zap } from "lucide-react";

export function GameWin({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="endgame-overlay">
      <div className="endgame-card success">
        <div className="endgame-header">
          <div>
            <h2 className="text-3xl font-display text-white">MISSION SUCCESS</h2>
            <p className="muted small">Reactor stabilized. Entropy contained.</p>
          </div>
          <div className="endgame-badge success">
            <CheckCircle size={16} />
            SECURE
          </div>
        </div>

        <div className="endgame-metrics">
          <div className="endgame-metric">
            <div className="muted small">Fuel Purity</div>
            <div className="text-2xl">99.98%</div>
          </div>
          <div className="endgame-metric">
            <div className="muted small">Power Output</div>
            <div className="text-2xl">12.5 TW</div>
          </div>
          <div className="endgame-metric">
            <div className="muted small">Reactor Status</div>
            <div className="flex items-center gap-2 text-emerald-300">
              <Shield size={16} /> Contained
            </div>
          </div>
          <div className="endgame-metric">
            <div className="muted small">Entropy Drift</div>
            <div className="flex items-center gap-2 text-cyan-200">
              <Sparkles size={16} /> Stable
            </div>
          </div>
        </div>

        <div className="endgame-logs" style={{ marginTop: 20 }}>
          <div className="text-emerald-300">[OK] Warp lattice stabilized.</div>
          <div className="text-emerald-200">[OK] Core temperature falling to nominal bands.</div>
          <div className="text-emerald-100">[OK] Horizon drive synced to mission clock.</div>
          <div className="text-cyan-200">&gt; Graph reactor ready for next directive.</div>
        </div>

        <div className="endgame-actions">
          <button className="game-start-button" onClick={onRestart}>
            Debrief <ArrowRight size={16} />
          </button>
        </div>
        <div className="muted small flex items-center gap-2 justify-center" style={{ marginTop: 8 }}>
          <Zap size={14} /> Victory recorded in mission log
        </div>
      </div>
    </div>
  );
}
