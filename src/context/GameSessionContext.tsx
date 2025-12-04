import { createContext, useContext, useMemo, useRef, useState } from "react";
import { GameEngine } from "../engine/GameEngine";
import { initialGameState, type GameState, type LocationName, type ViewMode } from "../engine/models/GameState";
import type { CommandResult } from "../engine/models/Commands";

interface GameSessionContextValue {
  state: GameState;
  isActive: boolean;
  showWarp: boolean;
  showGame: boolean;
  endgameDeciding: boolean;
  endgameOutcome?: "win" | "lose";
  pendingOutcome?: "win" | "lose";
  dialogues: Record<LocationName, string[]>;
  miningActive: boolean;
  analyzingSample?: string;
  transitioningTo?: LocationName;
  resetEndgame: () => void;
  startGameSequence: () => void;
  completeGameSequence: () => void;
  completeEndgame: () => void;
  advanceDialogue: (location: LocationName) => void;
  startMining: () => void;
  completeMining: (outcome: "success" | "failure", sampleId?: string) => void;
  completeAnalyze: () => void;
  addDialogue: (location: LocationName, line: string) => void;
  inspectView?: { id: string };
  setInspectView: (payload?: { id: string }) => void;
  commitLocation: (target: LocationName) => void;
  handleGameCommand: (input: string) => CommandResult;
  setViewMode: (viewMode: ViewMode, viewData?: unknown) => void;
}

const GameSessionContext = createContext<GameSessionContextValue | undefined>(undefined);

const initialDialogues: Record<LocationName, string[]> = {
  BRIDGE: [
    "Operador, desculpa te acordar assim, mas temos uma emergência. Sou a Capitã K.",
    "Estamos em órbita de Kepler-186f. Um acidente drenou quase todo o combustível e uma tempestade hostil está chegando.",
    "Alyie está na superfície comandando a extração de matéria exótica.",
    "A equipe de pesquisa está tentando gerar combustível das amostras. Vá até Alyie, garanta um lote seguro e siga para o laboratório.",
    "O laboratório vai te orientar na validação. Só traga para a sala de comando quando tivermos certeza de que o reator vai aceitar.",
  ],
  LAB: [
    "Operador? Aqui é Dinbours W., ciência e contenção. Bem-vindo ao laboratório.",
    "Estamos triando minérios trazidos da superfície. É muito arriscado usar eles no reator sem uma análise rigorosa",
    "Vamos isolar os candidatos mais promissores. Preciso que você valide os padrões enquanto ajusto as matrizes.",
    "Quando encontrar um lote viável, registre-o e reporte de volta à Capitã. Sem autorização dela, nada entra no núcleo.",
  ],
  SURFACE: [
    "Equipe de extração online. Sou Alyie Reyes, comando de campo.",
    "Tempestade elétrica se aproximando — nosso perfurador precisa terminar antes que os relâmpagos derretam os sensores.",
    "Se achar um minério que não exploda ao toque, priorize. Preciso de algo que o laboratório não descarte imediatamente.",
    "Assim que tiver amostra promissora, registre e envie o lote. Depois vá ao laboratório para validar antes de subir para a sala de comando.",
  ],
};

function cloneDialogues() {
  return {
    BRIDGE: [ ...initialDialogues.BRIDGE ],
    LAB: [ ...initialDialogues.LAB ],
    SURFACE: [ ...initialDialogues.SURFACE ],
  };
}

export function GameSessionProvider({ children }: { children: React.ReactNode }) {
  const engineRef = useRef<GameEngine | null>(null);
  const [state, setState] = useState<GameState>(initialGameState());
  const [isActive, setIsActive] = useState(false);
  const [showWarp, setShowWarp] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [endgameOutcome, setEndgameOutcome] = useState<"win" | "lose" | undefined>(undefined);
  const [endgameDeciding, setEndgameDeciding] = useState(false);
  const [pendingOutcome, setPendingOutcome] = useState<"win" | "lose" | undefined>(undefined);
  const [dialogues, setDialogues] = useState<Record<LocationName, string[]>>(cloneDialogues());
  const [miningActive, setMiningActive] = useState(false);
  const [analyzingSample, setAnalyzingSample] = useState<string | undefined>(undefined);
  const [inspectView, setInspectView] = useState<{ id: string } | undefined>(undefined);
  const [transitioningTo, setTransitioningTo] = useState<LocationName | undefined>(undefined);

  const startGameSequence = () => {
    engineRef.current = new GameEngine();
    setState(initialGameState());
    setIsActive(true);
    setShowWarp(true);
    setEndgameOutcome(undefined);
    setPendingOutcome(undefined);
    setEndgameDeciding(false);
    setDialogues(cloneDialogues());
    setMiningActive(false);
  };

  const handleGameCommand = (input: string): CommandResult => {
    const engine = engineRef.current;
    if (!engine) {
      return { success: false, terminalOutput: "[SYS] initialize mission first with init" };
    }
    const prevLocation = state.currentLocation;
    const result = engine.handle(input);
    if (result.newState) {
      if (result.newState.currentLocation && result.newState.currentLocation !== prevLocation) {
        setDialogues(prev => ({ ...prev, [prevLocation]: [] }));
      }
      setState(prev => ({ ...prev, ...result.newState }));
    }
    if (result.pendingLocation && result.pendingLocation !== prevLocation) {
      setTransitioningTo(result.pendingLocation);
    }
    if (result.outcome) {
      setPendingOutcome(result.outcome);
      setEndgameDeciding(true);
    }
    if (result.action?.type === "mine") {
      setMiningActive(true);
    }
    if (result.action?.type === "analyze") {
      setAnalyzingSample(result.action.payload.id);
    }
    if (result.view?.type === "inspect") {
      setInspectView({ id: result.view.payload.id });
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

  const advanceDialogue = (location: LocationName) => {
    setDialogues(prev => {
      const queue = prev[location] ?? [];
      if (queue.length === 0) return prev;
      return { ...prev, [location]: queue.slice(1) };
    });
  };

  const startMining = () => {
    setMiningActive(true);
  };

  const completeMining = (outcome: "success" | "failure", sampleId?: string) => {
    setMiningActive(false);
    if (outcome === "success" && sampleId) {
      setState(prev => {
        const hasBatches = (prev.batches ?? []).length > 0;
        if (!hasBatches) {
          const newBatchId = `batch_${Math.floor(Math.random() * 9000 + 1000)}`;
          const batches = [ { id: newBatchId, samples: [sampleId] } ];
          engineRef.current?.mergeState({ batches });
          return { ...prev, batches };
        }
        const batches = prev.batches.map((batch, idx) =>
          idx === prev.batches.length - 1 ? { ...batch, samples: [ ...batch.samples, sampleId ] } : batch,
        );
        engineRef.current?.mergeState({ batches });
        return { ...prev, batches };
      });
    }
  };

  const completeAnalyze = () => {
    if (analyzingSample) {
      setInspectView({ id: analyzingSample });
    }
    setAnalyzingSample(undefined);
  };

  const addDialogue = (location: LocationName, line: string) => {
    setDialogues(prev => ({ ...prev, [location]: [ line, ...(prev[location] ?? []) ] }));
  };

  const commitLocation = (target: LocationName) => {
    setState(prev => ({ ...prev, currentLocation: target }));
    engineRef.current?.mergeState({ currentLocation: target });
    setTransitioningTo(undefined);
  };

  const setViewMode = (viewMode: ViewMode, viewData?: unknown) => {
    setState(prev => ({ ...prev, viewMode, viewData }));
    engineRef.current?.mergeState({ viewMode, viewData });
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
      dialogues,
      miningActive,
      analyzingSample,
      transitioningTo,
      resetEndgame,
      startGameSequence,
      completeGameSequence,
      completeEndgame,
      advanceDialogue,
      startMining,
      completeMining,
      completeAnalyze,
      addDialogue,
      commitLocation,
      inspectView,
      setInspectView,
      handleGameCommand,
      setViewMode,
    }),
    [
      state,
      isActive,
      showWarp,
      showGame,
      endgameDeciding,
      endgameOutcome,
      pendingOutcome,
      dialogues,
      miningActive,
      analyzingSample,
      transitioningTo,
      inspectView,
      setViewMode,
    ],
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
