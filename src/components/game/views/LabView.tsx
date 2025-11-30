import { useState } from "react";
import "./LabView.css";
import labImage from "../../../assets/labView.png";
import scientistDinbours from "../../../assets/scientist_dinbours_d.png";

export function LabView() {
  const introQueue = [
    "Operador? Aqui é Dinbours W., ciência e contenção. Bem-vindo ao laboratório.",
    "Estamos triando minérios trazidos da superfície. Sem análise, o reator os rejeita — ou pior, explode.",
    "Vou isolar os candidatos mais promissores. Preciso que você valide os padrões no terminal enquanto ajusto as matrizes.",
    "Quando encontrar um lote viável, registre-o e reporte de volta à Capitã. Sem autorização dela, nada entra no núcleo.",
  ];
  const defaultLine = "Se não trouxer dados úteis, não interrompa meu fluxo. Traga leituras sólidas ou volte à superfície.";

  const [queue, setQueue] = useState<string[]>(introQueue);
  const hasQueue = queue.length > 0;
  const currentLine = hasQueue ? queue[0] : defaultLine;

  const advance = () => {
    if (!hasQueue) return;
    setQueue(prev => prev.slice(1));
  };

  return (
    <div className="lab-view" style={{ backgroundImage: `url(${labImage})` }}>
      <img src={scientistDinbours} alt="Cientista Dinbours W." className="lab-scientist" />
      <button
        type="button"
        className={`lab-dialogue ${hasQueue ? "" : "dialogue-idle"}`}
        onClick={hasQueue ? advance : undefined}
        aria-label="Mensagem do cientista Dinbours"
      >
        <div className="dialogue-meta">Dinbours W. • Pesquisa</div>
        <p className="dialogue-line">{currentLine}</p>
        {hasQueue && <div className="dialogue-next">Clique para continuar ▸</div>}
      </button>
      {!hasQueue && <span className="sr-only">Mensagem padrão do laboratório: {defaultLine}</span>}
    </div>
  );
}
