import { useGameSession } from "../../../../context/GameSessionContext";
import "./SurfaceView.css";
import surfaceImage from "../../../../assets/surfaceView.png";
import commanderAlyie from "../../../../assets/commander_alyie.png";

export function SurfaceView() {
  const { dialogues, advanceDialogue, state } = useGameSession();
  const hasBatches = (state.batches ?? []).length > 0;
  const activeBatch = state.batches?.[state.batches.length - 1];
  const defaultLine = hasBatches
    ? `Temos um batch em andamento (${activeBatch?.key || "sem chave"}). Garanta mais amostras promissoras e envie ao laboratório.`
    : "Nada de novo no inventário. Mas ei, se estiver entediado olhando para as estrelas, que tal coordenar uma extração manual? Os sensores sísmicos estão agitados, sinto que vamos achar algo se você der a ordem.";

  const queue = dialogues.SURFACE ?? [];
  const hasQueue = queue.length > 0;
  const currentLine = hasQueue ? queue[0] : defaultLine;

  return (
    <div className="surface-view" style={{ backgroundImage: `url(${surfaceImage})` }}>
      <img src={commanderAlyie} alt="Comandante Alyie Reyes" className="surface-commander" />
      <button
        type="button"
        className={`surface-dialogue ${hasQueue ? "" : "dialogue-idle"}`}
        onClick={hasQueue ? () => advanceDialogue("SURFACE") : undefined}
        aria-label="Mensagem da comandante Alyie Reyes"
      >
        <div className="dialogue-meta">Alyie Reyes • Campo</div>
        <p className="dialogue-line">{currentLine}</p>
        {hasQueue && <div className="dialogue-next">Clique para continuar ▸</div>}
      </button>
    </div>
  );
}
