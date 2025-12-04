import { useGameSession } from "../../../../context/GameSessionContext";
import "./BridgeView.css";
import bridgeImage from "../../../../assets/bridgeView.png";
import captainAlyia from "../../../../assets/alyia.png";

export function BridgeView() {
  const { dialogues, advanceDialogue } = useGameSession();
  const defaultLine = "Mantenha-me atualizada assim que tiver um minério viável. Sem dados, sem autorização.";

  const queue = dialogues.BRIDGE ?? [];
  const hasQueue = queue.length > 0;
  const currentLine = hasQueue ? queue[0] : defaultLine;

  return (
    <div className="bridge-view" style={{ backgroundImage: `url(${bridgeImage})` }}>
      <img src={captainAlyia} alt="Capitã K" className="bridge-alyia" />
      <button
        type="button"
        className={`bridge-dialogue ${hasQueue ? "" : "dialogue-idle"}`}
        onClick={hasQueue ? () => advanceDialogue("BRIDGE") : undefined}
        aria-label="Mensagem da Capitã K"
      >
        <div className="dialogue-meta">K • Comando</div>
        <p className="dialogue-line">{currentLine}</p>
        {hasQueue && <div className="dialogue-next">Clique para continuar ▸</div>}
      </button>
    </div>
  );
}
