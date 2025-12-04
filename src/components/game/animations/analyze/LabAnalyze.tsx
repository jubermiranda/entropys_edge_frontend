import { useEffect, useState } from "react";
import "./LabAnalyze.css";
import { Brain, Cpu, Activity } from "lucide-react";

interface LabAnalyzeProps {
  oreId: string;
  initialPhase?: "processing" | "done";
  onComplete: () => void;
}

export function LabAnalyze({ oreId, onComplete, initialPhase = "processing" }: LabAnalyzeProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"processing" | "done">(initialPhase);
  const [logs, setLogs] = useState<string[]>(() =>
    initialPhase === "done"
      ? [ "[OK] probabilidades calculadas." ]
      : [ "[LAB] iniciando pipeline markoviano...", "[SYS] carregando matriz de transição..." ]
  );

  const pushLog = (text: string) => {
    setLogs(prev => [ ...prev.slice(-6), text ]);
  };

  useEffect(() => {
    if (initialPhase === "done") {
      setProgress(100);
      setPhase("done");
      return;
    }
    let current = 0;
    const timer = window.setInterval(() => {
      const jitter = 6 + Math.random() * 10;
      current = Math.min(100, current + jitter);
      setProgress(current);
      if (current > 25 && current < 35) pushLog("calculando matriz fundamental N...");
      if (current > 55 && current < 65) pushLog("resolvendo absorções B = N*R...");
      if (current > 80 && current < 90) pushLog("normalizando probabilidades...");
      if (current >= 100) {
        window.clearInterval(timer);
        setPhase("done");
        pushLog("[OK] probabilidades calculadas.");
      }
    }, 110);
    return () => window.clearInterval(timer);
  }, [initialPhase]);

  return (
    <div className="lab-analyze-overlay">
      <div className={`lab-analyze-card ${phase}`}>
        <div className="analyze-header">
          <Cpu size={18} />
          <span>Protocolo Markov</span>
          <code className="ore-tag">{oreId}</code>
        </div>

        {phase === "processing" && (
          <>
            <div className="analyze-progress">
              <div className="analyze-bar">
                <div className="analyze-fill" style={{ width: `${progress}%` }} />
              </div>
              <div className="analyze-metrics">
                <span>Iterações</span>
                <strong>{progress.toFixed(0)}%</strong>
              </div>
            </div>
            <div className="analyze-logs">
              {logs.map((log, idx) => (
                <div key={`${log}-${idx}`} className="log-line">
                  <Activity size={12} />
                  <span>{log}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {phase === "done" && (
          <div className="analyze-result">
            <div className="icon-wrap">
              <Brain size={28} />
            </div>
            <p>Matriz de probabilidade carregada.</p>
            <button className="analyze-action" onClick={onComplete}>Visualizar</button>
          </div>
        )}
      </div>
    </div>
  );
}
