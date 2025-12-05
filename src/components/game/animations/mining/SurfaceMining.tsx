import { useEffect, useState } from "react";
import "./SurfaceMining.css";
import { Drill, Box, AlertTriangle } from "lucide-react";

interface SurfaceMiningProps {
  onComplete: () => void;
  result?: { outcome: "success" | "failure"; oreId?: string; batchKey?: string };
}

export function SurfaceMining({ onComplete, result }: SurfaceMiningProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"drilling" | "success" | "failure">("drilling");
  const [sampleId, setSampleId] = useState<string | undefined>(result?.oreId);
  const [logs, setLogs] = useState<string[]>([
    "[SURFACE] link estabelecido.",
    "[SYS] perfuratriz aquecendo...",
  ]);
  const [readyForClose, setReadyForClose] = useState(false);

  const pushLog = (text: string) => {
    setLogs(prev => [ ...prev.slice(-6), text ]);
  };

  useEffect(() => {
    let current = 0;
    const timer = window.setInterval(() => {
      const jitter = 3 + Math.random() * 6;
      current = Math.min(100, current + jitter);
      setProgress(current);
      if (current > 25 && current < 35) pushLog("Rachando crosta rochosa...");
      if (current > 55 && current < 65) pushLog("Seismic scan rodando...");
      if (current > 80 && current < 90) pushLog("Captando assinatura isotópica...");
      if (current >= 100) {
        window.clearInterval(timer);
        const success = result ? result.outcome === "success" : Math.random() < 0.75;
        if (success) {
          const id = result?.oreId || `ore_${Math.floor(Math.random() * 9000 + 1000)}`;
          setSampleId(id);
          setPhase("success");
          pushLog(`[OK] Veio localizado: ${id}`);
        } else {
          setPhase("failure");
          pushLog("[WARN] Veio vazio. Nenhuma amostra coletada.");
        }
        setReadyForClose(true);
      }
    }, 90);
    return () => window.clearInterval(timer);
  }, [onComplete, result]);

  useEffect(() => {
    if (!readyForClose) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onComplete, readyForClose]);

  return (
    <div className="mining-overlay">
      <div className={`mining-card ${phase}`}>
        {phase === "drilling" && (
          <>
            <div className="mining-header">
              <Drill size={18} />
              <span>Sequência de Perfuração</span>
            </div>
            <div className="mining-progress">
              <div className="mining-bar">
                <div className="mining-fill" style={{ height: `${progress}%` }} />
              </div>
              <div className="mining-metrics">
                <span>Profundidade</span>
                <strong>{progress.toFixed(0)} m</strong>
              </div>
            </div>
            <div className="mining-logs">
              {logs.map((log, idx) => (
                <div key={`${log}-${idx}`} className="log-line">{log}</div>
              ))}
            </div>
          </>
        )}

        {phase === "success" && (
          <div className="mining-result success">
            <div className="icon-wrap">
              <Box size={32} />
            </div>
            {sampleId && <code className="ore-id">{sampleId}</code>}
            <button className="mining-action" onClick={() => onComplete()}>
              OK
            </button>
          </div>
        )}

        {phase === "failure" && (
          <div className="mining-result failure">
            <div className="icon-wrap">
              <AlertTriangle size={32} />
            </div>
            <p>Nenhuma amostra extraída</p>
            <button className="mining-action" onClick={() => onComplete()}>
              OK
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
