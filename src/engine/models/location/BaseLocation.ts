import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";

export abstract class BaseLocation {
  abstract name: LocationName;
  private static locations: LocationName[] = [ "BRIDGE", "SURFACE", "LAB" ];

  onEnter(state: GameState): GameState {
    return {
      ...state,
      currentLocation: this.name,
      viewMode: "DEFAULT",
    };
  }

  process(ctx: CommandContext, state: GameState): CommandResult {
    // global commands first
    if (ctx.name === "help") {
      return { success: true, terminalOutput: this.help() };
    }
    if (ctx.name === "status") {
      if (ctx.args.includes("-h") || ctx.args.includes("--help")) {
        return { success: true, terminalOutput: "status: show current location and system state" };
      }
      return { success: true, terminalOutput: `[SYS] Location: ${state.currentLocation}` };
    }
    if (ctx.name === "exit") {
      return { success: true, terminalOutput: "[SYS] encerrando missão.", newState: { missionExit: true } };
    }
    if (ctx.name === "goto") {
      if (ctx.args.includes("-h") || ctx.args.includes("--help")) {
        return { success: true, terminalOutput: this.gotoHelp() };
      }
      const targetRaw = ctx.args[0]?.toUpperCase();
      if (!targetRaw) {
        return { success: false, terminalOutput: this.gotoHelp() };
      }
      if (!BaseLocation.locations.includes(targetRaw as LocationName)) {
        return { success: false, terminalOutput: "local invalido" };
      }
      const target = targetRaw as LocationName;
      if (target !== state.currentLocation) {
        return {
          success: true,
          terminalOutput: `jumping to ${target.toLowerCase()}...`,
          pendingLocation: target,
        };
      }
      return { success: false, terminalOutput: "invalid destination" };
    }

    return this.processLocal(ctx, state);
  }

  protected abstract processLocal(ctx: CommandContext, state: GameState): CommandResult;

  protected help(): string {
    return [
      "Available commands:",
      "  help                     show this help",
      "  status [-h]              show current location",
      "  exit                     sair do jogo",
      "  goto [location] [-h]     move to: bridge | surface | lab",
    ].join("\n");
  }

  protected gotoHelp(): string {
    return [
      "goto [location]",
      "  location options:",
      "    bridge",
      "    surface",
      "    lab",
    ].join("\n");
  }
}
