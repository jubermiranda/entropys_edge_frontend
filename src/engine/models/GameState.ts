export type LocationName = "BRIDGE" | "SURFACE" | "LAB";
export type ViewMode = "DEFAULT" | "ORE_LIST" | "GRAPH_VISUALIZER" | "MISSION_BRIEFING" | "INVENTORY_OVERLAY";

export interface GameState {
  currentLocation: LocationName;
  viewMode: ViewMode;
  viewData?: unknown;
  inventory: unknown[];
  batches: Array<{ id: string; samples: string[] }>;
  pendingAuthorizationId?: string;
  flags: {
    shipStatusVisible: boolean;
    labStatusVisible: boolean;
    missionPhase: string;
  };
}

export function initialGameState(): GameState {
  return {
    currentLocation: "BRIDGE",
    viewMode: "DEFAULT",
    viewData: undefined,
    inventory: [],
    batches: [],
    pendingAuthorizationId: undefined,
    flags: {
      shipStatusVisible: true,
      labStatusVisible: true,
      missionPhase: "INIT",
    },
  };
}
