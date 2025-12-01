import type { CommandContext, CommandResult } from "./models/Commands";
import { initialGameState, type GameState, type LocationName } from "./models/GameState";
import { BaseLocation } from "./models/location/BaseLocation";
import { BridgeLocation } from "./models/location/Bridge";
import { SurfaceLocation } from "./models/location/Surface";
import { LabLocation } from "./models/location/Lab";

const locationMap: Record<LocationName, BaseLocation> = {
  BRIDGE: new BridgeLocation(),
  SURFACE: new SurfaceLocation(),
  LAB: new LabLocation(),
};

export class GameEngine {
  private state: GameState;

  constructor(initial?: Partial<GameState>) {
    this.state = { ...initialGameState(), ...initial };
  }

  getState() {
    return this.state;
  }

  mergeState(partial: Partial<GameState>) {
    this.state = { ...this.state, ...partial };
  }

  handle(rawInput: string): CommandResult {
    const raw = rawInput.trim();
    if (!raw) return { success: false };

    const [name, ...args] = raw.split(/\s+/);
    const ctx: CommandContext = { raw, name: name.toLowerCase(), args };
    const location = locationMap[this.state.currentLocation];
    const result = location.process(ctx, this.state);

    if (result.newState) {
      this.state = { ...this.state, ...result.newState };
    }
    // pendingLocation handled by caller/transition; state update deferred

    return result;
  }
}
