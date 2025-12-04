import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";
import { BaseLocation } from "./BaseLocation";

export class LabLocation extends BaseLocation {
  name: LocationName = "LAB";

  protected processLocal(ctx: CommandContext, state: GameState): CommandResult {
    if (ctx.name === "help") {
      return { success: true, terminalOutput: this.help() };
    }

    const inventory = (state.inventory as Array<{ id: string; state?: string }> | undefined) ?? [];

    if (ctx.name === "inventory") {
      if (ctx.args.includes("--show")) {
        const mockOres = inventory.map(item => ({
          id: item.id,
          name: item.id,
          status: item.state ?? "raw",
        }));
        return {
          success: true,
          newState: { viewMode: "INVENTORY_OVERLAY", viewData: mockOres },
        };
      }

      if (inventory.length === 0) {
        return { success: true, terminalOutput: "[LAB] inventário vazio." };
      }
      const lines = [ "inventory", ...inventory.map(item => `  ${item.id} - ${item.state ?? "raw"}`) ];
      return { success: true, terminalOutput: lines.join("\n") };
    }

    if (ctx.name === "process") {
      const target = ctx.args[0];
      if (!target) return { success: false, terminalOutput: "uso: process <id>" };
      const found = inventory.find(item => item.id === target);
      if (!found) return { success: false, terminalOutput: "[LAB] amostra não encontrada no inventário." };
      if ((found.state ?? "raw") !== "raw") {
        return { success: false, terminalOutput: "[LAB] amostra já processada." };
      }
      const updated = inventory.map(item =>
        item.id === target ? { ...item, state: "processed" } : item,
      );
      return {
        success: true,
        terminalOutput: `[LAB] processando ${target}... assinatura registrada.`,
        newState: { inventory: updated },
      };
    }

    if (ctx.name === "analyze") {
      const target = ctx.args[0];
      if (!target) return { success: false, terminalOutput: "uso: analyze <id>" };
      const found = inventory.find(item => item.id === target);
      if (!found) return { success: false, terminalOutput: "[LAB] amostra não encontrada no inventário." };
      return {
        success: true,
        terminalOutput: `[LAB] analisando ${target} com protocolo Markov...`,
        action: { type: "analyze", payload: { id: target } },
      };
    }

    if (ctx.name === "unlock") {
      const key = ctx.args[0];
      if (!key) {
        return { success: false, terminalOutput: "uso: unlock <key>" };
      }
      const batches = state.batches ?? [];
      const batch = batches.find(b => b.key === key);
      if (!batch) {
        return { success: false, terminalOutput: "[LAB] chave inválida. Nenhum batch encontrado." };
      }
      const remainingBatches = batches.filter(b => b.key !== key);
      const movedSamples = batch.ores ?? [];
      const inventory = [
        ...((state.inventory as Array<{ id: string; state?: string }>) ?? []),
        ...movedSamples.map(entry => ({ id: entry.id, state: "raw" })),
      ];
      return {
        success: true,
        terminalOutput: `[LAB] batch ${key} liberado. ${movedSamples.length} amostra(s) movidas para o laboratório.`,
        newState: { batches: remainingBatches, inventory },
      };
    }

    return { success: false, terminalOutput: "[LAB] comando não reconhecido." };
  }

  protected help(): string {
    return [
      ...super.help().split("\n"),
      "  unlock <key>              liberar batch para o laboratório",
      "  inventory                 listar amostras no laboratório",
      "  process <id>              processar amostra raw",
      "  analyze <id>              processar e inspecionar amostra",
    ].join("\n");
  }
}
