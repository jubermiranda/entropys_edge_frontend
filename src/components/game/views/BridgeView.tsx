import { useState } from "react";
import "./BridgeView.css";
import bridgeImage from "../../../assets/bridgeView.png";
import captainAlyia from "../../../assets/alyia.png";

export function BridgeView() {
  const introQueue = [
    "Que bom que chegou, Operador. Sou a Capitã Alyia. Precisamos de você na ponte agora.",
    "Estamos no fio do combustível e uma tempestade hostil está vindo. Se não sairmos logo, ficaremos presos neste setor.",
    "O reator é exigente: só aceita minério processado e autorizado. Qualquer carga bruta pode causar overload imediato.",
    "Desça à superfície e alinhe-se com a equipe de exploração. Eles têm um lote experimental que precisamos analisar.",
    "Leve ao laboratório para validar. Se encontrar uma carga promissora, retorne e me reporte — só então autorizaremos o reator.",
  ];
  const defaultLine = "Mantenha-me atualizada assim que tiver um minério viável. Sem dados, sem autorização.";

  const [queue, setQueue] = useState<string[]>(introQueue);
  const hasQueue = queue.length > 0;
  const currentLine = hasQueue ? queue[0] : defaultLine;

  const advance = () => {
    if (!hasQueue) return;
    setQueue(prev => prev.slice(1));
  };

  return (
    <div className="bridge-view" style={{ backgroundImage: `url(${bridgeImage})` }}>
      <img src={captainAlyia} alt="Capitã Alyia" className="bridge-alyia" />
      <button
        type="button"
        className={`bridge-dialogue ${hasQueue ? "" : "dialogue-idle"}`}
        onClick={hasQueue ? advance : undefined}
        aria-label="Mensagem da Capitã Alyia"
      >
        <div className="dialogue-meta">Alyia • Comando</div>
        <p className="dialogue-line">{currentLine}</p>
        {hasQueue && <div className="dialogue-next">Clique para continuar ▸</div>}
      </button>
      {/* fallback for keyboard navigation when queue terminou */}
      {!hasQueue && (
        <span className="sr-only">Mensagem padrão da Capitã: {defaultLine}</span>
      )}
    </div>
  );
}
