import "../home/Home.css";

interface Props {
  onStart: () => void | Promise<void>;
  disabled?: boolean;
  viewed?: boolean;
}

export function StartNotification({ onStart, disabled, viewed }: Props) {
  return (
    <div className="stack">
      <pre className="notification-body detail">
        [WARN] A capitã K. solicitou sua presença urgente. estão com problemas na missão de exploração no planeta Kepler-186f.
      </pre>
      {!viewed && !disabled && (
        <button type="button" className="game-start-button" onClick={onStart} disabled={disabled}>
          Iniciar missão
        </button>
      )}
    </div>
  );
}
