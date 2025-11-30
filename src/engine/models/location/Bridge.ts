import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";
import { BaseLocation } from "./BaseLocation";

export class BridgeLocation extends BaseLocation {
  name: LocationName = "BRIDGE";

  protected processLocal(ctx: CommandContext, _state: GameState): CommandResult {
    if (ctx.name === "authorize" && ctx.args.includes("-h")) {
      return { success: true, terminalOutput: "authorize <id>\n  ex: authorize ore_test_42" };
    }

    if (ctx.name === "authorize") {
      const target = ctx.args[0];
      if (!target) {
        return { success: false, terminalOutput: "usage: authorize <id>" };
      }
      const allowed = [ "ore_test_42", "ore_test_43" ];
      if (!allowed.includes(target)) {
        return { success: false, terminalOutput: `[AUTH] minério rejeitado (id inválido: ${target}).` };
      }
      return {
        success: true,
        terminalOutput: `Confirmar uso do minério ${target} como combustível do reator? Esta ação é irreversível. Digite: confirm authorize`,
        newState: { pendingAuthorizationId: target },
      };
    }

    if (ctx.name === "confirm" && ctx.args[0] === "authorize") {
      if (!_state.pendingAuthorizationId) {
        return { success: false, terminalOutput: "[AUTH] nenhum minério autorizado. use: authorize <id>" };
      }
      const oreId = _state.pendingAuthorizationId;
      if (oreId === "ore_test_43") {
        return {
          success: true,
          terminalOutput: `[AUTH] combustível ${oreId} instável. Reator entrou em overload!`,
          outcome: "lose",
          newState: { pendingAuthorizationId: undefined },
        };
      }
      const roll = Math.random();
      const outcome: "win" | "lose" = roll < 0.42 ? "lose" : "win";
      return {
        success: true,
        terminalOutput:
          outcome === "win"
            ? `[AUTH] combustível ${oreId} validado. Reator estabilizado!`
            : `[AUTH] combustível ${oreId} instável. Reator entrou em overload!`,
        outcome,
        newState: { pendingAuthorizationId: undefined },
      };
    }

    return { success: false, terminalOutput: "[BRIDGE] comando não reconhecido." };
  }
}
