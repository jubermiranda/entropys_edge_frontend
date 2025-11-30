import type { CommandContext, CommandResult } from "../Commands";
import type { GameState, LocationName } from "../GameState";

export abstract class BaseLocation {
  abstract name: LocationName;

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
      return { success: true, terminalOutput: `[SYS] Location: ${state.currentLocation}` };
    }
    if (ctx.name === "goto") {
      const target = ctx.args[0]?.toUpperCase() as LocationName | undefined;
      if (target && target !== state.currentLocation) {
        return {
          success: true,
          terminalOutput: `jumping to ${target.toLowerCase()}...`,
          newState: { currentLocation: target },
        };
      }
      return { success: false, terminalOutput: "invalid destination" };
    }

    return this.processLocal(ctx, state);
  }

  protected abstract processLocal(ctx: CommandContext, state: GameState): CommandResult;

  protected help(): string {
    return "help, status, goto <bridge|surface|lab>";
  }
}
