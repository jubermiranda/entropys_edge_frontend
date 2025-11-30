import "./BridgeView.css";
import bridgeImage from "../../../assets/bridgeView.png";

export function BridgeView() {
  return (
    <div className="bridge-view" style={{ backgroundImage: `url(${bridgeImage})` }}>
      <div className="bridge-overlay">
        <div className="bridge-tag">COMMAND DECK</div>
        <div className="bridge-readout">
          <p className="muted small">Anomalia de entropia em foco.</p>
          <p className="muted small">Console primário pronto para comandos.</p>
        </div>
      </div>
    </div>
  );
}
