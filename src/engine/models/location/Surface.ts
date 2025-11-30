import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";
import { BaseLocation } from "./BaseLocation";

export class SurfaceLocation extends BaseLocation {
  name: LocationName = "SURFACE";

  protected processLocal(_ctx: CommandContext, _state: GameState): CommandResult {
    return { success: false, terminalOutput: "[SURFACE] comando não reconhecido." };
  }
}
