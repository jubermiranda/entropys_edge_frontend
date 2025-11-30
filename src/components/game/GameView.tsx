import "./GameView.css";
import { useNavigate } from "react-router-dom";
import { useGameSession } from "../../context/GameSessionContext";
import { BridgeView } from "./views/BridgeView";
import { SurfaceView } from "./views/SurfaceView";
import { LabView } from "./views/LabView";
import { EndGameDecide } from "./animations/endgame/EndGameDecide";
import { GameWin } from "./animations/endgame/GameWin";
import { GameOver } from "./animations/endgame/GameOver";

export function GameView() {
  const { state, endgameOutcome, pendingOutcome, endgameDeciding, completeEndgame, resetEndgame } = useGameSession();
  const navigate = useNavigate();

  const exitToHome = () => {
    resetEndgame();
    navigate("/home");
  };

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
      {endgameDeciding && pendingOutcome && (
        <EndGameDecide outcome={pendingOutcome} onComplete={completeEndgame} />
      )}
      {endgameOutcome === "win" && <GameWin onExit={exitToHome} />}
      {endgameOutcome === "lose" && <GameOver onExit={exitToHome} />}
    </div>
  );
}
