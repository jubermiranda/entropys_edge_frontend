import type { BatchSummary, CharacterSummary, OreSummary } from "./entities";

export type LocationName = "BRIDGE" | "SURFACE" | "LAB";
export type ViewMode = "DEFAULT" | "ORE_LIST" | "GRAPH_VISUALIZER" | "MISSION_BRIEFING" | "INVENTORY_OVERLAY";

export interface GameState {
  gameId?: number;
  currentLocation: LocationName;
  viewMode: ViewMode;
  viewData?: unknown;
  analysisModuleLoaded: boolean;
  inventory: OreSummary[];
  batches: BatchSummary[];
  characters: CharacterSummary[];
  pendingAnalysis?: string;
  pendingAuthorizationId?: string;
  flags: {
    shipStatusVisible: boolean;
    labStatusVisible: boolean;
    missionPhase: string;
  };
}

export function initialGameState(): GameState {
  return {
    gameId: undefined,
    currentLocation: "BRIDGE",
    viewMode: "DEFAULT",
    viewData: undefined,
    analysisModuleLoaded: false,
    inventory: [],
    batches: [],
    characters: [],
    pendingAnalysis: undefined,
    pendingAuthorizationId: undefined,
    flags: {
      shipStatusVisible: true,
      labStatusVisible: true,
      missionPhase: "INIT",
    },
  };
}
