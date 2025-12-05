import { createContext, useContext, useEffect, useRef, useState } from "react";
import { GameEngine } from "../engine/GameEngine";
import { initialGameState, type GameState, type LocationName, type ViewMode } from "../engine/models/GameState";
import type { CommandResult } from "../engine/models/Commands";

interface GameSessionContextValue {
  state: GameState;
  isActive: boolean;
  showBoot: boolean;
  showWarp: boolean;
  showGame: boolean;
  showDoom: boolean;
  endgameDeciding: boolean;
  endgameOutcome?: "win" | "lose";
  pendingOutcome?: "win" | "lose";
  dialogues: Record<LocationName, string[]>;
  miningActive: boolean;
  miningResult?: { outcome: "success" | "failure"; oreId?: string; batchKey?: string };
  analyzingSample?: { id: string; immediate?: boolean };
  transitioningTo?: LocationName;
  resetEndgame: () => void;
  startGameSequence: () => Promise<void>;
  completeBootSequence: () => void;
  completeGameSequence: () => void;
  completeEndgame: () => void;
  openDoom: () => void;
  closeDoom: () => void;
  advanceDialogue: (location: LocationName) => void;
  startMining: () => void;
  completeMining: () => void;
  completeAnalyze: () => void;
  addDialogue: (location: LocationName, line: string) => void;
  inspectView?: { id: string };
  setInspectView: (payload?: { id: string }) => void;
  commitLocation: (target: LocationName) => void;
  handleGameCommand: (input: string) => Promise<CommandResult>;
  setViewMode: (viewMode: ViewMode, viewData?: unknown) => void;
}

const GameSessionContext = createContext<GameSessionContextValue | undefined>(undefined);

const initialDialogues: Record<LocationName, string[]> = {
  BRIDGE: [
    "Imediato, acorde! Temos luz vermelha em todos os painéis. Um acidente drenou o reator e a gravidade de Kepler-186f está nos puxando.",
    "A única chance é usar a matéria bruta lá de baixo, mas é uma aposta arriscada: o minério é instável. Se errarmos a composição, a nave explode.",
    "O plano é simples: Vá para a superfície do planeta pra ajudar a Alyie a extrair o minério. Leve o contêiner para o laboratório e faça o Dr. Dinbours processar a estabilidade.",
    "Não volte aqui até ter certeza absoluta que o combustível é seguro. Agora vá, mexa-se!",
  ],
  LAB: [
    "Quem deixou a porta aberta? Ah... é você. Não toque em nada, estou calibrando o espectrômetro.",
    "A Capitã quer jogar pedras no núcleo. Loucura. Essa matéria transita entre estados de forma caótica. Tentar simular cada variação na força bruta levaria décadas de processamento. Se estabilizar em lixo, viramos poeira cósmica.",
    "Não temos tempo para tentativa e erro. Precisamos de algo mais eficiente. Isso é um problema clássico de Cadeias de Markov, você deveria ter aprendido isso na academia.",
    "E Imediato... se o gráfico mostrar que vai virar lixo, descarte. Não me faça perder tempo autorizando suicídio.",
  ],
  SURFACE: [
    "Olha só quem desceu da torre de marfim! Bem-vindo à lama, Imediato. Cuidado onde pisa.",
    "Estamos correndo contra o relógio. Essa tempestade magnética vai fritar meus drones em breve.",
  ],
};

function cloneDialogues() {
  return {
    BRIDGE: [ ...initialDialogues.BRIDGE ],
    LAB: [ ...initialDialogues.LAB ],
    SURFACE: [ ...initialDialogues.SURFACE ],
  };
}

const defaultLine = (location: LocationName, hasBatch: boolean): string[] => {
  if (location === "LAB" && hasBatch) {
    return [ "Parece que você tem amostras novas pra mim. Destrave o lote pra eu poder começar as análises." ];
  }
  const first = initialDialogues[location]?.[0];
  return first ? [ first ] : [];
};

// eslint-disable-next-line react-refresh/only-export-components
export function GameSessionProvider({ children }: { children: React.ReactNode }) {
  const engineRef = useRef<GameEngine | null>(null);
  const [state, setState] = useState<GameState>(initialGameState());
  const [isActive, setIsActive] = useState(false);
  const [showBoot, setShowBoot] = useState(false);
  const [showWarp, setShowWarp] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [showDoom, setShowDoom] = useState(false);
  const [endgameOutcome, setEndgameOutcome] = useState<"win" | "lose" | undefined>(undefined);
  const [endgameDeciding, setEndgameDeciding] = useState(false);
  const [pendingOutcome, setPendingOutcome] = useState<"win" | "lose" | undefined>(undefined);
  const [dialogues, setDialogues] = useState<Record<LocationName, string[]>>(cloneDialogues());
  const [miningActive, setMiningActive] = useState(false);
  const [miningResult, setMiningResult] = useState<{ outcome: "success" | "failure"; oreId?: string; batchKey?: string } | undefined>(undefined);
  const [analyzingSample, setAnalyzingSample] = useState<{ id: string; immediate?: boolean } | undefined>(undefined);
  const [inspectView, setInspectView] = useState<{ id: string } | undefined>(undefined);
  const [transitioningTo, setTransitioningTo] = useState<LocationName | undefined>(undefined);
  const processingCompleteRef = useRef(false);
  const processTimerRef = useRef<number | null>(null);
  const labBatchPromptRef = useRef(false);

  const clearProcessTimer = () => {
    if (processTimerRef.current) {
      window.clearTimeout(processTimerRef.current);
      processTimerRef.current = null;
    }
  };

  const startGameSequence = async () => {
    clearProcessTimer();
    processingCompleteRef.current = false;
    labBatchPromptRef.current = false;
    const engine = new GameEngine();
    engineRef.current = engine;
    const newState = await engine.startNewGame();
    setState(newState);
    setInspectView(undefined);
    setIsActive(true);
    setShowBoot(true);
    setShowWarp(false);
    setShowGame(false);
    setEndgameOutcome(undefined);
    setPendingOutcome(undefined);
    setEndgameDeciding(false);
    setDialogues(cloneDialogues());
    setMiningActive(false);
  };

  const completeBootSequence = () => {
    setShowBoot(false);
    setShowWarp(true);
  };

  const handleGameCommand = async (input: string): Promise<CommandResult> => {
    const engine = engineRef.current;
    if (!engine) {
      return { success: false, terminalOutput: "[SYS] initialize mission first with init" };
    }
    const prevLocation = state.currentLocation;
    const result = await engine.handle(input);
    const pendingState = result.newState ? { ...state, ...(result.newState as Partial<GameState>) } : state;
    const hasPendingBatch = (pendingState.batches ?? []).some(b => b.ores.length > 0);
    const hadPrompt = labBatchPromptRef.current;
    labBatchPromptRef.current = hasPendingBatch;
    if (result.newState) {
      const newState = result.newState as Partial<GameState>;
      if ((newState as any).missionExit) {
        resetEndgame();
        return result;
      }
      if (newState.currentLocation && newState.currentLocation !== prevLocation) {
        setDialogues(prev => ({
          ...prev,
          [prevLocation]: defaultLine(prevLocation, false),
        }));
      }
      setState(prev => ({ ...prev, ...newState }));
    }
    if (pendingState.currentLocation === "LAB" && hasPendingBatch && !hadPrompt) {
      setDialogues(prev => ({ ...prev, LAB: defaultLine("LAB", true) }));
    }
    if (result.pendingLocation && result.pendingLocation !== prevLocation) {
      setTransitioningTo(result.pendingLocation);
    }
    if (result.outcome) {
      setPendingOutcome(result.outcome);
      setEndgameDeciding(true);
    }
    if (result.action?.type === "mine") {
      setMiningResult(result.action.payload);
      setMiningActive(true);
    }
    if (result.action?.type === "analyze") {
      setAnalyzingSample({ id: result.action.payload.id, immediate: result.action.payload.immediate });
    }
    if (result.view?.type === "inspect") {
      const payload = result.view.payload as { id: string };
      setInspectView({ id: payload.id });
    }
    if (result.action?.type === "auto_process") {
      processingCompleteRef.current = false;
      setDialogues(prev => ({
        ...prev,
        LAB: [ "Ok, vou processar as amostras deste lote e aviso quando estiver pronto para analisar." ],
      }));
      const delay = result.action.payload.delayMs;
      clearProcessTimer();
      const timerId = window.setTimeout(async () => {
        try {
          if (!engineRef.current) return;
          const nextState = await engineRef.current.processAllOres();
          setState(prev => ({ ...prev, inventory: nextState.inventory }));
          labBatchPromptRef.current = false;
          if (!processingCompleteRef.current) {
            setDialogues(prev => ({ ...prev, LAB: [ "Terminei de processar o lote. As amostras estão prontas para análise." ] }));
            processingCompleteRef.current = true;
          }
        } catch (err) {
          console.error(err);
        }
        processTimerRef.current = null;
      }, delay);
      processTimerRef.current = timerId;
    }
    return result;
  };

  const resetEndgame = () => {
    clearProcessTimer();
    processingCompleteRef.current = false;
    labBatchPromptRef.current = false;
    setEndgameOutcome(undefined);
    setPendingOutcome(undefined);
    setEndgameDeciding(false);
    setShowGame(false);
    setShowBoot(false);
    setShowWarp(false);
    setIsActive(false);
    engineRef.current = null;
    setInspectView(undefined);
    setState(initialGameState());
  };

  useEffect(() => {
    return () => clearProcessTimer();
  }, []);

  const completeGameSequence = () => {
    setShowWarp(false);
    setShowGame(true);
  };

  const openDoom = () => setShowDoom(true);
  const closeDoom = () => setShowDoom(false);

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

  const completeMining = () => {
    setMiningActive(false);
    setMiningResult(undefined);
  };

  const completeAnalyze = () => {
    if (analyzingSample) {
      setInspectView({ id: analyzingSample.id });
    }
    setAnalyzingSample(undefined);
  };

  const addDialogue = (location: LocationName, line: string) => {
    setDialogues(prev => ({ ...prev, [location]: [ line, ...(prev[location] ?? []) ] }));
  };

  const commitLocation = (target: LocationName) => {
    setState(prev => {
      const prevLocation = prev.currentLocation;
      const updatedDialogues =
        prevLocation === target
          ? prev.dialogues
          : { ...prev.dialogues, [prevLocation]: defaultLine(prevLocation, false) };
      const hasBatch = (prev.batches ?? []).some(b => b.ores.length > 0);
      const targetReset = { ...updatedDialogues, [target]: defaultLine(target, target === "LAB" && hasBatch) };
      return { ...prev, currentLocation: target, dialogues: targetReset };
    });
    engineRef.current?.mergeState({ currentLocation: target });
    if (target !== "LAB") {
      setInspectView(undefined);
    }
    setTransitioningTo(undefined);
  };

  const setViewMode = (viewMode: ViewMode, viewData?: unknown) => {
    setState(prev => ({ ...prev, viewMode, viewData }));
    engineRef.current?.mergeState({ viewMode, viewData });
  };

  const value: GameSessionContextValue = {
    state,
    isActive,
    showBoot,
    showWarp,
    showGame,
    showDoom,
    endgameDeciding,
    endgameOutcome,
    pendingOutcome,
    dialogues,
    miningActive,
    miningResult,
    analyzingSample,
    transitioningTo,
    resetEndgame,
    startGameSequence,
    completeBootSequence,
    completeGameSequence,
    completeEndgame,
    openDoom,
    closeDoom,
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
  };

  return <GameSessionContext.Provider value={value}>{children}</GameSessionContext.Provider>;
}

export function useGameSession() {
  const ctx = useContext(GameSessionContext);
  if (!ctx) {
    throw new Error("useGameSession must be used within GameSessionProvider");
  }
  return ctx;
}
