import "./GameView.css";
import { useNavigate } from "react-router-dom";
import { useGameSession } from "../../context/GameSessionContext";
import { BridgeView } from "./locations/bridge/BridgeView";
import { SurfaceView } from "./locations/surface/SurfaceView";
import { LabView } from "./locations/lab/LabView";
import { EndGameDecide } from "./animations/endgame/EndGameDecide";
import { GameWin } from "./animations/endgame/GameWin";
import { GameOver } from "./animations/endgame/GameOver";
import { SurfaceMining } from "./animations/mining/SurfaceMining";
import { InspectGraph } from "./animations/inspect/InspectGraph";
import { LocationTransition } from "./animations/transition/LocationTransition";
import InventoryOverlay from "./locations/lab/InventoryOverlay";
import { LabAnalyze } from "./animations/analyze/LabAnalyze";

export function GameView() {
  const {
    state,
    endgameOutcome,
    pendingOutcome,
    endgameDeciding,
    miningActive,
    miningResult,
    analyzingSample,
    inspectView,
    setInspectView,
    handleGameCommand,
    transitioningTo,
    commitLocation,
    completeEndgame,
    resetEndgame,
    completeMining,
    completeAnalyze,
    setViewMode,
  } = useGameSession();
  const navigate = useNavigate();

  const exitToHome = () => {
    resetEndgame();
    navigate("/home");
  };

  const handleInspectClose = () => {
    const viewData = state.viewData as { returnToInventory?: boolean } | undefined;
    if (viewData?.returnToInventory) {
      setViewMode("INVENTORY_OVERLAY", state.inventory);
    }
    setInspectView(undefined);
  };

  const renderLocation = () => {
    switch (state.currentLocation) {
      case "BRIDGE":
        return <BridgeView />;
      case "SURFACE":
        return <SurfaceView />;
      case "LAB":
        return inspectView ? (
          <InspectGraph
            key={inspectView.id}
            sampleId={inspectView.id}
            onClose={handleInspectClose}
          />
        ) : (
          <LabView />
        );
      default:
        return null;
    }
  };

  return (
    <div className="game-container">
      <div className="game-card">{renderLocation()}</div>
      {state.viewMode === "INVENTORY_OVERLAY" && (
        <InventoryOverlay
          ores={state.inventory}
          onClose={() => setViewMode("DEFAULT", undefined)}
          onAnalyze={(oreId) => {
            setViewMode("DEFAULT", { returnToInventory: true });
            void handleGameCommand(`analyze ${oreId}`);
          }}
        />
      )}
      {endgameDeciding && pendingOutcome && (
        <EndGameDecide outcome={pendingOutcome} onComplete={completeEndgame} />
      )}
      {endgameOutcome === "win" && <GameWin onExit={exitToHome} />}
      {endgameOutcome === "lose" && <GameOver onExit={exitToHome} />}
      {miningActive && <SurfaceMining onComplete={completeMining} result={miningResult} />}
      {analyzingSample && (
        <LabAnalyze
          oreId={analyzingSample.id}
          initialPhase={analyzingSample.immediate ? "done" : "processing"}
          onComplete={() => completeAnalyze()}
        />
      )}
      {transitioningTo && (
        <LocationTransition
          target={transitioningTo}
          onComplete={() => commitLocation(transitioningTo)}
        />
      )}
    </div>
  );
}
