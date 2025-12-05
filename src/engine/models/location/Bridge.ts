import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";
import { BaseLocation } from "./BaseLocation";

export class BridgeLocation extends BaseLocation {
  name: LocationName = "BRIDGE";

  protected processLocal(ctx: CommandContext, _state: GameState): CommandResult {
    if (ctx.name === "ignite") {
      const target = ctx.args[0];
      if (!target) {
        return { success: false, terminalOutput: "usage: ignite <id>" };
      }
      if (target === "ore_42") {
        return {
          success: true,
          terminalOutput: "[BRIDGE] combustível ore_42 aceito. Reator estabilizado!",
          outcome: "win",
        };
      }
      if (target === "ore_43") {
        return {
          success: true,
          terminalOutput: "[BRIDGE] combustível ore_43 instável. Reator em overload!",
          outcome: "lose",
        };
      }
    }

    return { success: false, terminalOutput: "[BRIDGE] comando não reconhecido." };
  }
}
