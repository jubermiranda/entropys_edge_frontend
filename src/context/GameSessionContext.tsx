import { createContext, useContext, useMemo, useRef, useState } from "react";
import { GameEngine } from "../engine/GameEngine";
import { initialGameState, type GameState } from "../engine/models/GameState";
import type { CommandResult } from "../engine/models/Commands";

interface GameSessionContextValue {
  state: GameState;
  isActive: boolean;
  initGame: () => void;
  handleGameCommand: (input: string) => CommandResult;
}

const GameSessionContext = createContext<GameSessionContextValue | undefined>(undefined);

export function GameSessionProvider({ children }: { children: React.ReactNode }) {
  const engineRef = useRef<GameEngine | null>(null);
  const [state, setState] = useState<GameState>(initialGameState());
  const [isActive, setIsActive] = useState(false);

  const initGame = () => {
    engineRef.current = new GameEngine();
    setState(initialGameState());
    setIsActive(true);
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
    return result;
  };

  const value = useMemo(
    () => ({
      state,
      isActive,
      initGame,
      handleGameCommand,
    }),
    [state, isActive],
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
