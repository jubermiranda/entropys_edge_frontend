import { useGameSession } from "../../../../context/GameSessionContext";
import "./LabView.css";
import labImage from "../../../../assets/labView.png";
import scientistDinbours from "../../../../assets/scientist_dinbours_d.png";

export function LabView() {
  const { state, dialogues, advanceDialogue } = useGameSession();
  const hasBatches = (state.batches ?? []).length > 0;

  const defaultLine = hasBatches
    ? "Temos amostras no sistema. Inspecione o inventário ou volte à superfície para coletar mais."
    : "Parece que não temos nenhuma amostra ainda pra começarmos. Vá à superfície falar com a comandante!";

  const queue = dialogues.LAB ?? [];
  const hasQueue = queue.length > 0;
  const currentLine = hasQueue ? queue[0] : defaultLine;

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
