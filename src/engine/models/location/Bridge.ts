import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";
import { BaseLocation } from "./BaseLocation";

export class BridgeLocation extends BaseLocation {
  name: LocationName = "BRIDGE";

  protected processLocal(_ctx: CommandContext, _state: GameState): CommandResult {
    return { success: false, terminalOutput: "[BRIDGE] comando não reconhecido." };
  }
}
