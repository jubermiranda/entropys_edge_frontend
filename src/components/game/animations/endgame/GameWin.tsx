import "./endgame.css";
import { ArrowRight, CheckCircle, Shield, Sparkles, Zap, Trophy, Rocket, Stars, Flame } from "lucide-react";

export function GameWin({ onExit }: { onExit: () => void }) {
  return (
    <div className="endgame-overlay">
      <div className="endgame-card success">
        <div className="endgame-rings">
          <div className="ring ring-1" />
          <div className="ring ring-2" />
          <div className="ring ring-3" />
        </div>
        <div className="endgame-sweep" />
        <div className="endgame-sparks" />
        <div className="endgame-header">
          <div>
            <h2 className="text-3xl font-display text-white flex items-center gap-2">
              <Trophy size={24} /> MISSION SUCCESS
            </h2>
            <p className="muted small">Reator estabilizado. Entropia contida. Tripulação salva.</p>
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
          <div className="endgame-metric">
            <div className="muted small">Launch Window</div>
            <div className="flex items-center gap-2 text-amber-200">
              <Rocket size={16} /> Clear
            </div>
          </div>
        </div>

        <div className="endgame-logs" style={{ marginTop: 20 }}>
          <div className="text-emerald-300">[OK] Warp lattice stabilized.</div>
          <div className="text-emerald-200">[OK] Core temperature falling to nominal bands.</div>
          <div className="text-emerald-100">[OK] Horizon drive synced to mission clock.</div>
          <div className="text-cyan-200">&gt; Graph reactor ready for next directive.</div>
          <div className="text-amber-200">&gt; Dinbours: “Sabia que dava certo. Matemática vence.”</div>
        </div>

        <div className="endgame-actions">
          <button className="game-start-button" onClick={onExit}>
            Encerrar missão <ArrowRight size={16} />
          </button>
        </div>
        <div className="muted small flex items-center gap-2 justify-center" style={{ marginTop: 8 }}>
          <Zap size={14} /> Victory recorded in mission log
        </div>
      </div>
    </div>
  );
}
