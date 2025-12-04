import { http } from "../api/client";
import type { CommandResult } from "./models/Commands";

export type TerminalEntry = {
  command: string;
  output?: string;
};

export interface TerminalEngineDeps {
  isGameActive: () => boolean;
  startGame: () => Promise<void> | void;
  handleGameCommand: (input: string) => CommandResult | Promise<CommandResult>;
  getUserName?: () => string | undefined;
  triggerGlitch?: () => void;
}

export interface TerminalHandleResult {
  entries: TerminalEntry[];
  clear?: boolean;
}

export interface BootLog {
  line: string;
  ok?: boolean;
}

let sharedBooted = false;

export class TerminalEngine {
  private deps: TerminalEngineDeps;

  constructor(deps: TerminalEngineDeps) {
    this.deps = deps;
  }

  hasBooted() {
    return sharedBooted;
  }

  markBooted() {
    sharedBooted = true;
  }

  bootSequence(): BootLog[] {
    return [
      { line: "[BOOT] initializing entropy drive ...", ok: false },
      { line: "[LINK] uplink to Lambda Horizon established ...", ok: true },
      { line: "[AUTH] verifying command deck clearance ...", ok: true },
      { line: "[GRAPH] loading Markov modules ...", ok: true },
      { line: "[SYS] synthesizing synthwave HUD ...", ok: true },
      { line: "system ready!", ok: false },
    ];
  }

  async handle(input: string): Promise<TerminalHandleResult> {
    const command = input.trim();
    if (!command) {
      return { entries: [] };
    }

    const lower = command.toLowerCase();
    const userName = (this.deps.getUserName?.() || "operator").trim() || "operator";

    if (lower === "sudo" || lower.startsWith("sudo ")) {
      return {
        entries: [
          {
            command,
            output: `USER ${userName} IS NOT IN THE SUDOERS FILE. THIS INCIDENT WILL BE REPORTED TO CAPTAIN K.`,
          },
        ],
      };
    }

    if (lower === "load skynet") {
      this.deps.triggerGlitch?.();
      window.setTimeout(() => {
        void this.deps.handleGameCommand("__skynet_overload__");
      }, 10000);
      return { entries: [] };
    }

    if (lower === "load help") {
      return { entries: [ { command, output: "[?]" } ] };
    }

    if (lower === "load music") {
      return { entries: [ { command, output: "[SYS] audio pipeline pending. TODO: tocar música." } ] };
    }

    if (command === "clear") {
      return { entries: [], clear: true };
    }

    if (!this.deps.isGameActive()) {
      return this.handlePreGame(command);
    }

    const result = await this.deps.handleGameCommand(command);
    if (result.terminalOutput) {
      return { entries: [ { command, output: result.terminalOutput } ] };
    }

    return { entries: [] };
  }

  private async handlePreGame(command: string): Promise<TerminalHandleResult> {
    if (command === "help") {
      return { entries: [ { command, output: "help, status, compute, init, clear" } ] };
    }

    if (command === "status") {
      return { entries: [ { command, output: "Systems nominal. Ready to process graph payloads." } ] };
    }

    if (command === "compute") {
      let output = "Compute failed.";
      try {
        const response = await http.get("/compute");
        const data = await response.json().catch(() => ({}));
        if (response.ok && typeof data?.value === "number") {
          output = `Result: ${data.value}`;
        }
      } catch (error) {
        console.error(error);
        output = "Network error.";
      }
      return { entries: [ { command, output } ] };
    }

    if (command === "init") {
      await this.deps.startGame();
      return { entries: [ { command, output: "Initializing warp sequence..." } ] };
    }

    return { entries: [ { command, output: `command not found: ${command}` } ] };
  }
}
