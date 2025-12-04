import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";
import { BaseLocation } from "./BaseLocation";

export class SurfaceLocation extends BaseLocation {
  name: LocationName = "SURFACE";

  protected processLocal(ctx: CommandContext, _state: GameState): CommandResult {
    if (ctx.name === "help") {
      return { success: true, terminalOutput: this.help() };
    }
    if (ctx.name === "mine") {
      const batches = _state.batches ?? [];
      const currentBatch = batches.length > 0 ? batches[batches.length - 1] : undefined;
      const batchFull = currentBatch ? (currentBatch.ores?.length ?? 0) >= 6 : false;
      if (batchFull) {
        return { success: false, terminalOutput: "[SURFACE] o batch atual está cheio. Leve ao laboratório para prosseguir." };
      }
      return {
        success: true,
        terminalOutput: "[SURFACE] perfuratriz iniciada...",
        action: { type: "mine", payload: { outcome: "success" } },
      };
    }
    if (ctx.name === "batch" && ctx.args[0] === "status") {
      const batches = _state.batches ?? [];
      if (batches.length === 0) {
        return { success: true, terminalOutput: "batch status\n  nenhum batch ativo. use: mine para iniciar." };
      }
      const current = batches[batches.length - 1];
      const lines = [
        "batch status",
        `  ores (${current.ores.length}/6) [key: ${current.key}]`,
        ...current.ores.map(entry => `  ${entry.id}`),
      ];
      return { success: true, terminalOutput: lines.join("\n") };
    }
    if (ctx.name === "mine" && ctx.args.includes("-h")) {
      return { success: true, terminalOutput: "mine: inicia sequência de perfuração" };
    }
    return { success: false, terminalOutput: "[SURFACE] comando não reconhecido." };
  }

  protected help(): string {
    return [
      ...super.help().split("\n"),
      "  mine                     iniciar perfuração (somente superfície)",
      "  batch status             listar ores do batch atual",
    ].join("\n");
  }
}
