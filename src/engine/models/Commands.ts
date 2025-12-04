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
  action?: { type: "mine"; payload: { outcome: "success" | "failure"; oreId?: string; batchKey?: string } }
    | { type: "analyze"; payload: { id: string } }
    | { type: "auto_process"; payload: { delayMs: number } };
  view?: { type: "inspect"; payload: unknown };
  pendingLocation?: "BRIDGE" | "SURFACE" | "LAB";
}
