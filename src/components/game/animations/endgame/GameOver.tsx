import { useCallback, useEffect, useRef, useState } from "react";
import "./endgame.css";
import { Activity, AlertTriangle, ArrowRight, Flame, ShieldOff, WifiOff } from "lucide-react";

export function GameOver({ onExit }: { onExit: () => void }) {
  const [phase, setPhase] = useState<0 | 1 | 2>(0); // 0: processing, 1: critical, 2: dead
  const [percent, setPercent] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const addLog = useCallback((text: string) => {
    setLogs(prev => [ ...prev.slice(-4), `> ${text}` ]);
  }, []);

  const delay = useCallback((ms: number) => new Promise(res => setTimeout(res, ms)), []);

  const triggerShake = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    el.classList.remove("shake");
    void el.offsetWidth;
    el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), 1500);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      addLog("Initializing fuel injection sequence...");
      await delay(900);
      addLog("Ore matrix detected. Calculating eigenvalues...");
      for (let i = 0; i <= 75; i += 3) {
        if (cancelled) return;
        setPercent(i);
        await delay(30);
      }
      addLog("WARNING: Eigenvalue divergence detected.");
      setPhase(1);
      for (let i = 76; i <= 92; i++) {
        if (cancelled) return;
        setPercent(i);
        await delay(100);
      }
      addLog("CRITICAL ERROR: Matrix singularity!");
      addLog("Containment field collapsing...");
      triggerShake();
      await delay(1400);
      addLog("SIGNAL LOST...");
      setPhase(2);
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [addLog, delay, triggerShake]);

  const isCritical = phase === 1;
  const isDead = phase === 2;

  if (isDead) {
    return (
      <div className="endgame-overlay">
        <div className="endgame-card danger no-signal">
          <div className="endgame-static" />
          <div className="no-signal-content">
            <WifiOff size={96} />
            <div className="glitch-text">NO SIGNAL</div>
            <p className="muted small">Connection terminated — reactor offline</p>
            <p className="muted tiny">{new Date().toISOString()}</p>
            <button className="game-start-button danger-btn" onClick={onExit}>
              Sair <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="endgame-overlay">
      <div ref={containerRef} className="endgame-card danger">
        <div className="endgame-header">
          <div>
            <h2 className="text-3xl font-display text-white">MISSION FAILURE</h2>
            <p className="muted small">{isCritical ? "System critical — containment collapsing" : "Combustível instável. Reator em overload."}</p>
          </div>
          <div className="endgame-badge danger">
            <AlertTriangle size={16} />
            {isCritical ? "CRITICAL" : "PROCESSING"}
          </div>
        </div>

        <div className="endgame-progress">
          <div className="endgame-progress-bar danger-bar">
            <div
              className="endgame-progress-fill"
              style={{
                width: `${percent}%`,
                background: isCritical ? "linear-gradient(90deg, #ef4444, #f97316, #ef4444)" : undefined,
                boxShadow: isCritical ? "0 0 14px rgba(239, 68, 68, 0.7)" : undefined,
              }}
            />
          </div>
          <div className="flex justify-between muted small" style={{ marginTop: 6 }}>
            <span>{isCritical ? "CONTAINMENT FAILURE" : "ISOTOPE DECAY SIMULATION"}</span>
            <span>{percent}%</span>
          </div>
        </div>

        <div className="endgame-logs" style={{ marginTop: 16 }}>
          {logs.map((log, idx) => (
            <div key={idx} className={isCritical ? "text-red-300" : undefined}>
              {log}
            </div>
          ))}
        </div>

        <div className="endgame-metrics">
          <div className="endgame-metric">
            <div className="muted small">Core Status</div>
            <div className="flex items-center gap-8">
              <span className="flex items-center gap-6 text-red-300">
                <ShieldOff size={16} /> Overload
              </span>
              <span className="flex items-center gap-6 text-orange-300">
                <Flame size={16} /> Entropy spike
              </span>
            </div>
          </div>
          <div className="endgame-metric">
            <div className="muted small">Reactor Integrity</div>
            <div className={`flex items-center gap-6 ${isCritical ? "text-red-300" : "text-amber-200"}`}>
              <Activity size={16} /> {isCritical ? "Collapse imminent" : "Degrading"}
            </div>
          </div>
        </div>

        <div className="endgame-actions">
          <button className="game-start-button" onClick={onExit}>
            Sair <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
