export interface CommandContext {
  raw: string;
  name: string;
  args: string[];
}

export interface CommandResult {
  success: boolean;
  terminalOutput?: string;
  newState?: Record<string, unknown>;
  outcome?: "win" | "lose";
  action?: { type: "mine" } | { type: "analyze"; payload: { id: string } };
  view?: { type: "inspect"; payload: any };
  pendingLocation?: "BRIDGE" | "SURFACE" | "LAB";
}
