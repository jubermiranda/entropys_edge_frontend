import { createContext, useContext, useMemo, useRef, useState } from "react";
import { GameEngine } from "../engine/GameEngine";
import { initialGameState, type GameState } from "../engine/models/GameState";
import type { CommandResult } from "../engine/models/Commands";

interface GameSessionContextValue {
  state: GameState;
  isActive: boolean;
  showWarp: boolean;
  showGame: boolean;
  endgameDeciding: boolean;
  endgameOutcome?: "win" | "lose";
  pendingOutcome?: "win" | "lose";
  resetEndgame: () => void;
  startGameSequence: () => void;
  completeGameSequence: () => void;
  completeEndgame: () => void;
  handleGameCommand: (input: string) => CommandResult;
}

const GameSessionContext = createContext<GameSessionContextValue | undefined>(undefined);

export function GameSessionProvider({ children }: { children: React.ReactNode }) {
  const engineRef = useRef<GameEngine | null>(null);
  const [state, setState] = useState<GameState>(initialGameState());
  const [isActive, setIsActive] = useState(false);
  const [showWarp, setShowWarp] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [endgameOutcome, setEndgameOutcome] = useState<"win" | "lose" | undefined>(undefined);
  const [endgameDeciding, setEndgameDeciding] = useState(false);
  const [pendingOutcome, setPendingOutcome] = useState<"win" | "lose" | undefined>(undefined);

  const startGameSequence = () => {
    engineRef.current = new GameEngine();
    setState(initialGameState());
    setIsActive(true);
    setShowWarp(true);
    setEndgameOutcome(undefined);
    setPendingOutcome(undefined);
    setEndgameDeciding(false);
  };

  const handleGameCommand = (input: string): CommandResult => {
    const engine = engineRef.current;
    if (!engine) {
      return { success: false, terminalOutput: "[SYS] initialize mission first with init" };
    }
    const result = engine.handle(input);
    if (result.newState) {
      setState(prev => ({ ...prev, ...result.newState }));
    }
    if (result.outcome) {
      setPendingOutcome(result.outcome);
      setEndgameDeciding(true);
    }
    return result;
  };

  const resetEndgame = () => {
    setEndgameOutcome(undefined);
    setPendingOutcome(undefined);
    setEndgameDeciding(false);
    setShowGame(false);
    setIsActive(false);
    engineRef.current = null;
    setState(initialGameState());
  };

  const completeGameSequence = () => {
    setShowWarp(false);
    setShowGame(true);
  };

  const completeEndgame = () => {
    if (pendingOutcome) {
      setEndgameOutcome(pendingOutcome);
    }
    setPendingOutcome(undefined);
    setEndgameDeciding(false);
  };

  const value = useMemo(
    () => ({
      state,
      isActive,
      showWarp,
      showGame,
      endgameDeciding,
      endgameOutcome,
      pendingOutcome,
      resetEndgame,
      startGameSequence,
      completeGameSequence,
      completeEndgame,
      handleGameCommand,
    }),
    [state, isActive, showWarp, showGame, endgameDeciding, endgameOutcome, pendingOutcome],
  );

  return <GameSessionContext.Provider value={value}>{children}</GameSessionContext.Provider>;
}

export function useGameSession() {
  const ctx = useContext(GameSessionContext);
  if (!ctx) {
    throw new Error("useGameSession must be used within GameSessionProvider");
  }
  return ctx;
}
