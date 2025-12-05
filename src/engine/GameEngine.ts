import type { CommandResult } from "./models/Commands";
import { initialGameState, type GameState, type LocationName } from "./models/GameState";
import { analyzeOre, fetchInventory, fetchInventoryItem, mapInventoryToSummaries, processOre, unpackBatch } from "../api/lab";
import { gotoLocation, ignite, mine, startGame } from "../api/game";
import type { BatchEntry, BatchSummary, OreSummary } from "./models/entities";

export class GameEngine {
  private state: GameState;
  private analyzedIds: Set<string>;

  constructor(initial?: Partial<GameState>) {
    this.state = { ...initialGameState(), ...initial };
    const analyzed = (initial?.inventory || []).filter(o => o.status === "analyzed").map(o => o.id);
    this.analyzedIds = new Set(analyzed);
  }

  getState() {
    return this.state;
  }

  mergeState(partial: Partial<GameState>) {
    this.state = { ...this.state, ...partial };
    if (partial.inventory) {
      partial.inventory.forEach(o => {
        if (o.status === "analyzed") this.analyzedIds.add(o.id);
      });
    }
  }

  async startNewGame(): Promise<GameState> {
    const payload = await startGame();
    this.state = { ...initialGameState(), gameId: payload.id };
    return this.state;
  }

  async processAllOres(): Promise<GameState> {
    if (!this.state.gameId) return this.state;
    const response = await processOre(this.state.gameId, "*");
    const fetched = mapInventoryToSummaries({ inventory: response.inventory });
    const merged = fetched.map(o =>
      this.analyzedIds.has(o.id) ? { ...o, status: "analyzed" as const } : o
    );
    this.state = { ...this.state, inventory: merged };
    return this.state;
  }

  async handle(rawInput: string): Promise<CommandResult> {
    const raw = rawInput.trim();
    if (!raw) return { success: false };

    if (raw === "__skynet_overload__") {
      return {
        success: true,
        terminalOutput: "[SYS] AI override detectado. Núcleo entrando em colapso...",
        outcome: "lose",
      };
    }

    const [name, ...args] = raw.split(/\s+/);
    const lower = name.toLowerCase();

    if (lower === "exit") {
      return { success: true, terminalOutput: "[SYS] encerrando missão.", newState: { missionExit: true } };
    }
    if (lower === "help") return this.handleHelp();
    if (lower === "status") return { success: true, terminalOutput: `[SYS] Location: ${this.state.currentLocation}` };
    if (lower === "load") return this.handleLoad(args);
    if (lower === "goto") return this.handleGoto(args[0]);

    if (!this.state.gameId) {
      return { success: false, terminalOutput: "[SYS] missão não inicializada. use: init" };
    }

    switch (this.state.currentLocation) {
      case "SURFACE":
        return this.handleSurface(lower, args);
      case "LAB":
        return this.handleLab(lower, args);
      case "BRIDGE":
        return this.handleBridge(lower, args);
      default:
        return { success: false, terminalOutput: "local inválido" };
    }
  }

  private handleLoad(args: string[]): CommandResult {
    const target = (args[0] || "").toLowerCase().replace(/\.sys$/, "");
    if (target === "markov") {
      if (this.state.analysisModuleLoaded) {
        return { success: true, terminalOutput: "[SYS] módulo markov já está carregado." };
      }
      this.state = { ...this.state, analysisModuleLoaded: true };
      return {
        success: true,
        terminalOutput: "[SYS] módulo markov carregado do mainframe.",
        newState: { analysisModuleLoaded: true },
      };
    }
    return { success: false, terminalOutput: "[SYS] falha ao carregar módulo markov." };
  }

  private handleHelp(): CommandResult {
    return {
      success: true,
      terminalOutput: [
        "Available commands:",
        "  help                     show this help",
        "  status                   show current location",
        "  goto [bridge|surface|lab]",
        "  mine                     iniciar perfuração (surface)",
        "  batch status             mostrar batch atual (surface)",
        "  unpack <key>             liberar batch (lab)",
        "  inventory [--show]       listar inventário (lab)",
        "  load markov              carrega o módulo de markov do mainframe",
        ...(this.state.analysisModuleLoaded ? [ "  analyze <code>           analisar minério processed no lab" ] : []),
        "  ignite <code>            ativar ignição com amostra (bridge)",
      ].join("\n"),
    };
  }

  private async handleGoto(targetRaw?: string): Promise<CommandResult> {
    if (!targetRaw) {
      return { success: false, terminalOutput: "goto [bridge|surface|lab]" };
    }
    const target = targetRaw.toUpperCase() as LocationName;
    if (!["BRIDGE", "SURFACE", "LAB"].includes(target)) {
      return { success: false, terminalOutput: "local invalido" };
    }
    if (target === this.state.currentLocation) {
      return { success: false, terminalOutput: "já está neste local." };
    }
    try {
      if (this.state.gameId) {
        await gotoLocation(this.state.gameId, target);
      }
      return { success: true, terminalOutput: `jumping to ${target.toLowerCase()}...`, pendingLocation: target };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "falha ao mover";
      return { success: false, terminalOutput: message };
    }
  }

  private async handleSurface(cmd: string, args: string[]): Promise<CommandResult> {
    if (cmd === "batch" && args[0] === "status") {
      const batch = this.state.batches[this.state.batches.length - 1];
      if (!batch || batch.ores.length === 0) {
        return { success: true, terminalOutput: "batch status\n  nenhum batch ativo. use: mine para iniciar." };
      }
      const lines = [
        "batch status",
        `  ores (${batch.ores.length}/6) [key: ${batch.key ?? "?"}]`,
        ...batch.ores.map(o => `  ${o.id}`),
      ];
      return { success: true, terminalOutput: lines.join("\n") };
    }

    if (cmd === "mine") {
      try {
        const response = await mine(this.state.gameId!);
        if (response.mine_status !== "success") {
          return {
            success: true,
            terminalOutput: "[SURFACE] Veio vazio. Nenhuma amostra coletada.",
            action: { type: "mine", payload: { outcome: "failure" } },
          };
        }
        const newBatch = this.updateSurfaceBatch(response.batch_key ?? null, response.ore_id);
        const lines = [
          `[SURFACE] minério extraído: ${response.ore_id}`,
          `batch key: ${newBatch.key}`,
          `slots: ${newBatch.ores.length}/6`,
        ];
        return {
          success: true,
          terminalOutput: lines.join("\n"),
          action: { type: "mine", payload: { outcome: "success", oreId: response.ore_id, batchKey: newBatch.key ?? undefined } },
          newState: { batches: this.state.batches },
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "[SURFACE] perfuração falhou.";
        return { success: false, terminalOutput: message };
      }
    }

    return { success: false, terminalOutput: "[SURFACE] comando não reconhecido." };
  }

  private updateSurfaceBatch(batchKey: string | null, oreId?: string): BatchSummary {
    const existing = this.state.batches[this.state.batches.length - 1];
    const key = batchKey || existing?.key || null;
    const ores: BatchEntry[] = [ ...(existing?.ores ?? []) ];
    if (oreId) {
      ores.push({ id: oreId });
    }
    const summary: BatchSummary = { key, ores };
    const batches = existing ? [ ...this.state.batches.slice(0, -1), summary ] : [ summary ];
    this.state = { ...this.state, batches };
    return summary;
  }

  private async handleLab(cmd: string, args: string[]): Promise<CommandResult> {
    if (cmd === "inventory") {
      return this.handleInventory(args);
    }

    if (cmd === "load") {
      return this.handleLoad(args);
    }

    if (cmd === "unpack") {
      const key = args[0];
      if (!key) return { success: false, terminalOutput: "uso: unpack <key>" };
      try {
        const response = await unpackBatch(this.state.gameId!, key);
        const existing = this.state.inventory;
        const incoming = response.inventory.ores.map(entry => String(entry.id));
        const merged = [
          ...existing.filter(o => !incoming.includes(o.id)),
          ...incoming.map(id => {
            const prev = existing.find(o => o.id === id);
            return prev ? prev : ({ id, status: "processing" } as OreSummary);
          }),
        ];
        this.state = { ...this.state, inventory: merged, batches: [] };
        return {
          success: true,
          terminalOutput: `[LAB] batch ${key} liberado. ${incoming.length} amostra(s) movidas para o laboratório.`,
          newState: { inventory: merged, batches: [] },
          action: { type: "auto_process", payload: { delayMs: 25000 + Math.floor(Math.random() * 15000) } },
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "[LAB] falha ao liberar batch.";
        return { success: false, terminalOutput: message };
      }
    }

    if (cmd === "process") {
      return { success: false, terminalOutput: "[LAB] comando não reconhecido." };
    }

    if (cmd === "analyze") {
      if (!this.state.analysisModuleLoaded) {
        return { success: false, terminalOutput: "[LAB] comando não reconhecido." };
      }
      const target = args[0];
      if (!target) return { success: false, terminalOutput: "uso: analyze <code>" };
      const inventoryHas = this.state.inventory.find(o => o.id === target || o.name === target);
      if (!inventoryHas) return { success: false, terminalOutput: "[LAB] amostra não encontrada no inventário." };
      let oreDetail;
      try {
        oreDetail = await fetchInventoryItem(this.state.gameId!, target);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "[LAB] não foi possível ler a amostra.";
        return { success: false, terminalOutput: message };
      }

      const status = inventoryHas.status ?? "raw";
      const alreadyAnalyzed = !!oreDetail.ore.probability_matrix;
      if (status !== "processed" && status !== "analyzed" && !alreadyAnalyzed) {
        return { success: false, terminalOutput: "[LAB] amostra precisa estar em estado processed para analisar." };
      }
      if (alreadyAnalyzed || status === "analyzed") {
        this.analyzedIds.add(target);
        const updatedInventory = this.state.inventory.map(o =>
          o.id === target ? { ...o, status: "analyzed" } : o
        );
        this.state = { ...this.state, inventory: updatedInventory };
        return {
          success: true,
          terminalOutput: `[LAB] análise já disponível para ${target}.`,
          action: { type: "analyze", payload: { id: target, immediate: true } },
          newState: { inventory: updatedInventory },
        };
      }
      try {
        const response = await analyzeOre(this.state.gameId!, target);
        this.analyzedIds.add(target);
        const updatedInventory = this.state.inventory.map(o =>
          o.id === target ? { ...o, status: "analyzed" } : o
        );
        this.state = { ...this.state, inventory: updatedInventory };
        return {
          success: true,
          terminalOutput: `[LAB] análise concluída para ${target}.`,
          action: { type: "analyze", payload: { id: target } },
          newState: { inventory: updatedInventory },
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "[LAB] não foi possível analisar.";
        return { success: false, terminalOutput: message };
      }
    }

    return { success: false, terminalOutput: "[LAB] comando não reconhecido." };
  }

  private async handleInventory(args: string[]): Promise<CommandResult> {
    try {
      const payload = await fetchInventory(this.state.gameId!);
      const fetched = mapInventoryToSummaries(payload);
      const merged = fetched.map(o =>
        this.analyzedIds.has(o.id) ? { ...o, status: "analyzed" as const } : o
      );
      this.state = { ...this.state, inventory: merged };
      if (args.includes("--show")) {
        return {
          success: true,
          newState: { viewMode: "INVENTORY_OVERLAY", viewData: merged },
        };
      }
      const lines = [
        "inventory",
        ...merged.map(o => `  ${o.name ?? o.id} - ${o.status}`),
      ];
      if (merged.length === 0) {
        lines.push("  inventário vazio.");
      }
      return { success: true, terminalOutput: lines.join("\n"), newState: { inventory: merged } };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "[LAB] não foi possível ler inventário.";
      return { success: false, terminalOutput: message };
    }
  }

  private async handleBridge(cmd: string, args: string[]): Promise<CommandResult> {
    if (cmd === "ignite") {
      const target = args[0];
      if (!target) {
        return { success: false, terminalOutput: "uso: ignite <code>" };
      }
      // Two-step confirmation: first call stores the target, second identical call confirms.
      if (this.state.pendingAuthorizationId && this.state.pendingAuthorizationId === target) {
        this.state = { ...this.state, pendingAuthorizationId: undefined };
      } else {
        this.state = { ...this.state, pendingAuthorizationId: target };
        return {
          success: true,
          terminalOutput: `[BRIDGE] confirmar ignição de ${target}? repita: ignite ${target}`,
          newState: { pendingAuthorizationId: target },
        };
      }
      // Debug/shortcut payloads to force outcomes without backend validation
      if (target === "ore_42") {
        return {
          success: true,
          terminalOutput: `[BRIDGE] ignição simulada com ${target}. Reator estabilizado!`,
          outcome: "win",
          newState: { pendingAuthorizationId: undefined },
        };
      }
      if (target === "ore_43") {
        return {
          success: true,
          terminalOutput: `[BRIDGE] ignição simulada com ${target}. Reator em overload!`,
          outcome: "lose",
          newState: { pendingAuthorizationId: undefined },
        };
      }
      try {
        const res = await ignite(this.state.gameId!, target);
        const lines: string[] = [ `[BRIDGE] sequência de ignição iniciada para ${target}.` ];
        if (typeof res.fuel_probability === "number") {
          lines.push(`  prob. combustível estável: ${(res.fuel_probability * 100).toFixed(1)}%`);
        }
        if (typeof res.waste_probability === "number") {
          lines.push(`  prob. instabilidade: ${(res.waste_probability * 100).toFixed(1)}%`);
        }
        return {
          success: true,
          terminalOutput: lines.join("\n"),
          outcome: res.outcome,
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "[BRIDGE] ignição falhou.";
        return { success: false, terminalOutput: message };
      }
    }
    return { success: false, terminalOutput: "[BRIDGE] comando não reconhecido." };
  }
}
