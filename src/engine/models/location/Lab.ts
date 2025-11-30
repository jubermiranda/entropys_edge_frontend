import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";
import { BaseLocation } from "./BaseLocation";

export class LabLocation extends BaseLocation {
  name: LocationName = "LAB";

  protected processLocal(_ctx: CommandContext, _state: GameState): CommandResult {
    return { success: false, terminalOutput: "[LAB] comando não reconhecido." };
  }
}
