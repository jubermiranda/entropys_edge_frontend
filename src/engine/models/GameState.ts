export type LocationName = "BRIDGE" | "SURFACE" | "LAB";
export type ViewMode = "DEFAULT" | "ORE_LIST" | "GRAPH_VISUALIZER" | "MISSION_BRIEFING";

export interface GameState {
  currentLocation: LocationName;
  viewMode: ViewMode;
  viewData?: unknown;
  inventory: unknown[];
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
    pendingAuthorizationId: undefined,
    flags: {
      shipStatusVisible: true,
      labStatusVisible: true,
      missionPhase: "INIT",
    },
  };
}
