import "../home/Home.css";

interface Props {
  onStart: () => void;
  disabled?: boolean;
  viewed?: boolean;
}

export function StartNotification({ onStart, disabled, viewed }: Props) {
  return (
    <div className="stack">
      <pre className="notification-body detail">
        [WARN] O comandante solicitou sua presença urgente. A estabilidade do reator depende das projeções de grafos que só você consegue rodar.
      </pre>
      {!viewed && !disabled && (
        <button type="button" className="game-start-button" onClick={onStart} disabled={disabled}>
          Iniciar missão
        </button>
      )}
    </div>
  );
}
