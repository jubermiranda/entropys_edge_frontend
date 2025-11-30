import "./GameView.css";
import { useGameSession } from "../../context/GameSessionContext";
import { BridgeView } from "./views/BridgeView";
import { SurfaceView } from "./views/SurfaceView";
import { LabView } from "./views/LabView";

export function GameView() {
  const { state } = useGameSession();

  const renderLocation = () => {
    switch (state.currentLocation) {
      case "BRIDGE":
        return <BridgeView />;
      case "SURFACE":
        return <SurfaceView />;
      case "LAB":
        return <LabView />;
      default:
        return null;
    }
  };

  return (
    <div className="game-container">
      <div className="game-card">{renderLocation()}</div>
    </div>
  );
}
