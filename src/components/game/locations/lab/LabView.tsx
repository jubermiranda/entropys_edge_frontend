import { useGameSession } from "../../../../context/GameSessionContext";
import "./LabView.css";
import labImage from "../../../../assets/labView.png";
import scientistDinbours from "../../../../assets/scientist_dinbours_d.png";

export function LabView() {
  const { state, dialogues, advanceDialogue } = useGameSession();
  const batches = state.batches ?? [];
  const inventory = state.inventory ?? [];
  const hasProcessing = inventory.some(o => (o.status ?? "raw") === "processing");
  const hasAnalyzed = inventory.some(o => (o.status ?? "raw") === "analyzed");
  const hasProcessed = inventory.some(o => (o.status ?? "raw") === "processed");
  const hasBatches = batches.some(b => (b.ores?.length ?? 0) > 0);

  let defaultLine =
    "Quem deixou a porta aberta? Ah... é você. Não toque em nada, estou calibrando o espectrômetro.";
  if (hasProcessing) {
    defaultLine = "Processando as amostras do lote. Te aviso quando estiver pronto para analisar.";
  } else if (hasAnalyzed || hasProcessed) {
    defaultLine = "Amostras disponíveis no inventário. Use 'inventory --show' ou 'analyze <id>'.";
  } else if (hasBatches) {
    defaultLine = "Parece que você tem amostras novas pra mim. Destrave o lote pra eu poder começar as análises.";
  }

  const queue = dialogues.LAB ?? [];
  const stickyLine = queue.length === 1 ? queue[0] : undefined;
  const hasQueue = queue.length > 1;
  const currentLine = stickyLine ?? (queue.length > 0 ? queue[0] : defaultLine);

  return (
    <div className="lab-view" style={{ backgroundImage: `url(${labImage})` }}>
      <img src={scientistDinbours} alt="Cientista Dinbours W." className="lab-scientist" />
      <button
        type="button"
        className={`lab-dialogue ${hasQueue ? "" : "dialogue-idle"}`}
        onClick={hasQueue ? () => advanceDialogue("LAB") : undefined}
        aria-label="Mensagem do cientista Dinbours"
      >
        <div className="dialogue-meta">Dinbours W. • Pesquisa</div>
        <p className="dialogue-line">{currentLine}</p>
        {hasQueue && <div className="dialogue-next">Clique para continuar ▸</div>}
      </button>
    </div>
  );
}
