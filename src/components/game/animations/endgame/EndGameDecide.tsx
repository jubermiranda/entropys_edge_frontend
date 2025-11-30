import { useEffect, useState } from "react";
import "./endgame.css";

interface Props {
  outcome: "win" | "lose";
  onComplete: () => void;
}

export function EndGameDecide({ outcome, onComplete }: Props) {
  const [phase, setPhase] = useState(0);
  const [percent, setPercent] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const run = async () => {
      addLog("Initializing fuel injection sequence...");
      await delay(400);
      setPhase(1);
      addLog("Ore matrix detected. Calculating eigenvalues...");
      for (let i = 0; i <= 100; i += 5) {
        setPercent(i);
        await delay(20 + Math.random() * 15);
      }
      addLog("Markov chain stabilized. Absorption state reached.");
      await delay(400);
      addLog("Injecting into Reactor Core...");
      await delay(800);
      addLog(outcome === "win" ? "Core temperature dropping. Reactor stabilized." : "Core instability rising. Overload imminent.");
      await delay(600);
      setPhase(2);
      onComplete();
    };
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addLog = (text: string) => {
    setLogs(prev => [ ...prev.slice(-4), `> ${text}` ]);
  };

  const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

  return (
    <div className="endgame-overlay">
      <div className="endgame-card">
        <div className="endgame-header">
          <div>
            <h2 className="text-3xl font-display text-white">Reactor Sequence</h2>
            <p className="muted small">Entropy&apos;s Edge - Fuel Injection Protocol</p>
          </div>
          <div className="text-right">
            <div className="chip">{phase < 2 ? "PROCESSING" : "FINALIZING"}</div>
          </div>
        </div>

        <div className="endgame-progress">
          <div className="endgame-progress-bar">
            <div className="endgame-progress-fill" style={{ width: `${percent}%` }} />
          </div>
          <div className="flex justify-between muted small" style={{ marginTop: 6 }}>
            <span>ISOTOPE DECAY SIMULATION</span>
            <span>{percent}%</span>
          </div>
        </div>

        <div className="endgame-logs">
          {logs.map((log, idx) => (
            <div key={idx}>{log}</div>
          ))}
        </div>

        <div className="endgame-metrics">
          <div className="endgame-metric">
            <div className="muted small">Fuel Purity</div>
            <div className="text-2xl">99.9%</div>
          </div>
          <div className="endgame-metric">
            <div className="muted small">Power Output</div>
            <div className="text-2xl">{phase < 2 ? "Ramping..." : outcome === "win" ? "12.5 TW" : "Overload"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
