import { http } from "../api/client";
import type { CommandResult } from "./models/Commands";

export type TerminalEntry = {
  command: string;
  output?: string;
  delay?: number;
};

export interface TerminalEngineDeps {
  isGameActive: () => boolean;
  startGame: () => Promise<void> | void;
  handleGameCommand: (input: string) => CommandResult | Promise<CommandResult>;
  getUserName?: () => string | undefined;
  triggerGlitch?: () => void;
  openDoom?: () => void;
}

export interface TerminalHandleResult {
  entries: TerminalEntry[];
  clear?: boolean;
  newPrompt?: string;
}

export interface BootLog {
  line: string;
  ok?: boolean;
}

let sharedBooted = true;

type FsNodeType = "dir" | "file";

interface FsNode {
  name: string;
  type: FsNodeType;
  content?: string;
  children?: FsNode[];
}

export class TerminalEngine {
  private deps: TerminalEngineDeps;
  private fsRoot: FsNode;
  private currentPath: string[];
  private currentUser: string;
  private musicPlayer?: HTMLAudioElement;
  private currentTrack?: string;
  private missionProgress = { visitedSurface: false, obtainedSample: false, validatedSample: false };

  constructor(deps: TerminalEngineDeps) {
    this.deps = deps;
    const user = (deps.getUserName?.() || "operator").trim() || "operator";
    this.currentUser = user;
    this.fsRoot = this.buildFileSystem(user);
    this.currentPath = [ "home", user ];
  }

  prompt(): string {
    let pathStr: string;
    if (this.currentPath.join("/") === `home/${this.currentUser}`) {
      pathStr = "~";
    } else {
      pathStr = this.currentPath.length === 0 ? "/" : "/" + this.currentPath.join("/");
    }
    return `${this.currentUser}@entropy-edge:${pathStr}$`;
  }

  updateMissionProgress(progress: Partial<{ visitedSurface: boolean; obtainedSample: boolean; validatedSample: boolean }>) {
    this.missionProgress = { ...this.missionProgress, ...progress };
    this.updateReadme();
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

  complete(raw: string): string[] {
    const input = raw.trimStart();
    if (input.includes(" ")) {
      const [cmd, ...rest] = input.split(/\s+/);
      const argRaw = rest.join(" ");
      if (["cd", "ls", "cat"].includes(cmd)) {
        return this.completePath(argRaw);
      }
      if (cmd === "goto") {
        return ["bridge", "surface", "lab"].filter(loc => loc.startsWith(argRaw));
      }
       if (cmd === "load") {
         return ["markov", "markov.sys"].filter(opt => opt.startsWith(argRaw.toLowerCase()));
       }
      return [];
    }
    const base = input;
    return this.commandList().filter(cmd => cmd.startsWith(base));
  }

  private commandList(): string[] {
    return [
      "clear",
      "help",
      "status",
      "goto",
      "mine",
      "batch",
      "unpack",
      "inventory",
      "load",
      "analyze",
      "ignite",
      "ls",
      "cd",
      "cat",
      "pwd",
      "whoami",
    ];
  }

  private completePath(fragment: string): string[] {
    const raw = fragment.trim();
    const basePath = raw.includes("/") ? raw.slice(0, raw.lastIndexOf("/") + 1) : "";
    const targetPrefix = raw.includes("/") ? raw.slice(raw.lastIndexOf("/") + 1) : raw;
    const resolvedBase = this.resolvePath(basePath || ".");
    if (!resolvedBase) return [];
    const node = this.getNode(resolvedBase);
    if (!node || node.type !== "dir") return [];
    return (node.children || [])
      .filter(child => child.name.startsWith(targetPrefix))
      .map(child => `${basePath}${child.name}${child.type === "dir" ? "/" : ""}`);
  }

  async handle(input: string): Promise<TerminalHandleResult> {
    const command = input.trim();
    if (!command) {
      return { entries: [] };
    }

    const lower = command.toLowerCase();
    const userName = (this.deps.getUserName?.() || "operator").trim() || "operator";
    if (userName !== this.currentUser) {
      this.currentUser = userName;
      this.ensureUserHome(userName);
      this.currentPath = [ "home", userName ];
    }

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

    if (lower === "load skynet" || lower === "load skynet.bin") {
      this.deps.triggerGlitch?.();
      window.setTimeout(() => {
        void this.deps.handleGameCommand("__skynet_overload__");
      }, 10000);
      return { entries: [] };
    }

    if (lower === "load doom" || lower === "load doom.wad") {
      this.deps.openDoom?.();
      return { entries: [ { command, output: "[SYS] Loading DOOM module... press ESC to quit." } ] };
    }

    if (lower === "load help") {
      return { entries: [ { command, output: "[?]" } ] };
    }

    if (lower.startsWith("load music")) {
      const target = lower.split(" ")[1] || "music";
      const trackMap: Record<string, { url: string; label: string }> = {
        music: { url: "/Legends.mp3", label: "Legends.mp3" },
        "music.m3u": { url: "/Legends.mp3", label: "Legends.mp3" },
        music1: { url: "/music1.mp3", label: "music1.mp3" },
        "music1.mp3": { url: "/music1.mp3", label: "music1.mp3" },
        music2: { url: "/music2.flac", label: "music2.flac" },
        "music2.flac": { url: "/music2.flac", label: "music2.flac" },
      };
      const track = trackMap[target];
      if (!track) {
        return { entries: [ { command, output: "[SYS] módulo de áudio não encontrado." } ] };
      }
      if (typeof Audio === "undefined") {
        return { entries: [ { command, output: "[SYS] audio subsystem indisponível." } ] };
      }
      // Troca de faixa: pausa anterior e cria um novo player se for trilha diferente
      if (this.musicPlayer && this.currentTrack && this.currentTrack !== track.url) {
        try { this.musicPlayer.pause(); } catch { /* ignore */ }
      }
      if (!this.musicPlayer || this.currentTrack !== track.url) {
        this.musicPlayer = new Audio(track.url);
        this.musicPlayer.loop = true;
        this.musicPlayer.volume = 0.55;
        this.currentTrack = track.url;
      }
      if (this.musicPlayer.paused) {
        void this.musicPlayer.play().catch(() => {});
        return { entries: [ { command, output: `[SYS] streaming ${track.label}` } ] };
      } else {
        this.musicPlayer.pause();
        return { entries: [ { command, output: "[SYS] música pausada" } ] };
      }
    }

    if (lower === "load hal9000" || lower === "load hal9000.cfg" || lower === "load hal") {
      return {
        entries: [
          {
            command,
            output: "[HAL 9000] I'm sorry Dave, I'm afraid I can't do that",
          },
        ],
      };
    }

    if (lower === "load markov" || lower === "load markov.sys") {
      if (!this.deps.isGameActive()) {
        return { entries: [ { command, output: "[SYS] missão não inicializada. use: init" } ] };
      }
      try {
        const result = await this.deps.handleGameCommand(command);
        const output = result.terminalOutput || "[SYS] módulo markov carregado do mainframe.";
        return { entries: [ { command, output } ], newPrompt: this.prompt() };
      } catch (error) {
        console.log(error)
        return { entries: [ { command, output: "[SYS] falha ao carregar módulo markov." } ] };
      }
    }

    if (lower === "rm -rf /") {
      return {
        entries: [
          { command, output: "> WARNING: AUTHORIZATION ALPHA-OMEGA REQUIRED." },
          { command: "", output: "> COUNTDOWN: 3...", delay: 800 },
          { command: "", output: "> COUNTDOWN: 2...", delay: 1600 },
          { command: "", output: "> CAPTAIN K.: Imediato! Tire o dedo desse botão agora ou eu mesma jogo você na exclusa de ar!", delay: 2200 },
        ],
      };
    }

    const fsHandled = this.handleFsCommands(lower, command);
    if (fsHandled) return fsHandled;

    if (command === "clear") {
      return { entries: [], clear: true };
    }

    if (!this.deps.isGameActive()) {
      return this.handlePreGame(command);
    }

    try {
      const result = await this.deps.handleGameCommand(command);
      if (result.terminalOutput) {
        return { entries: [ { command, output: result.terminalOutput } ], newPrompt: this.prompt() };
      }
      return { entries: [], newPrompt: this.prompt() };
    } catch (error) {
      return { entries: [ { command, output: `[SYS] comando falhou ao executar: ${error instanceof Error ? error.message : "erro desconhecido"}` } ] };
    }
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

  private buildFileSystem(user: string): FsNode {
    return {
      name: "",
      type: "dir",
      children: [
        {
          name: "home",
          type: "dir",
          children: [
            {
              name: user,
              type: "dir",
              children: [
                {
                  name: "projects",
                  type: "dir",
                  children: [
                    {
                      name: "portfolio.md",
                      type: "file",
                      content: "# Logs de missão\n- Reator: crítico\n- Markov: procurar módulo\n- Dinbours: impaciente",
                    },
                    {
                      name: "todo.list",
                      type: "file",
                      content: "[x] Calibrar perfurador\n[x] Carregar módulo Markov\n[ ] Destravar rota de fuga",
                    },
                  ],
                },
                {
                  name: ".config",
                  type: "dir",
                  children: [
                    {
                      name: "theme.json",
                      type: "file",
                      content: '{\n  "theme": "dark",\n  "font": "Fira Code"\n}',
                    },
                  ],
                },
                { name: ".bash_history", type: "file", content: "init\nstatus\nls\nload markov" },
                {
                  name: ".bashrc",
                  type: "file",
                  content: "# ~/.bashrc\nexport PROMPT_COMMAND=history -a\nalias ll='ls -la'\n# legacy modules in /boot/legacy/modules",
                },
                {
                  name: "docs",
                  type: "dir",
                  children: [
                    {
                      name: "readme.txt",
                      type: "file",
                      content: this.readmeContent(),
                    },
                    {
                      name: "manuals",
                      type: "dir",
                      children: [
                        {
                          name: "reactor_safety_v4.md",
                          type: "file",
                          content: "# Protocolo de Segurança do Reator v4\n- Nunca insira matéria instável sem análise Markov\n- Descartar amostras com alto índice radioativo\n- Autorização da Capitã K. obrigatória",
                        },
                      ],
                    },
                  ],
                },
                { name: "secret.key", type: "file", content: "super-secret-api-key-12345" },
              ],
            },
          ],
        },
        {
          name: "etc",
          type: "dir",
          children: [
            { name: "hosts", type: "file", content: "127.0.0.1 localhost\n127.0.1.1 entropy-edge" },
            { name: "os-release", type: "file", content: 'NAME="EntropyOS"\\nVERSION="0.7.2 LTS"' },
            {
              name: "entropy",
              type: "dir",
              children: [
                { name: "motd", type: "file", content: "Observação: módulos legados residem em /boot/legacy/modules" },
              ],
            },
          ],
        },
        {
          name: "var",
          type: "dir",
          children: [
            {
              name: "log",
              type: "dir",
              children: [
                {
                  name: "syslog",
                  type: "file",
                  content: "System initialized successfully.\nLoading virtual kernel... ok\nUplink to Lambda Horizon: ok",
                },
              ],
            },
          ],
        },
        {
          name: "bin",
          type: "dir",
          children: [
            { name: "ls", type: "file", content: "Binary file" },
            { name: "cd", type: "file", content: "Binary file" },
            { name: "cat", type: "file", content: "Binary file" },
          ],
        },
        {
          name: "boot",
          type: "dir",
          children: [
            {
              name: "legacy",
              type: "dir",
              children: [
                {
                  name: "modules",
                  type: "dir",
                  children: [
                    { name: "readme.txt", type: "file", content: "load <item>\nmodules: markov.sys, music1.mp3, music2.flac, skynet.bin, hal9000.cfg, doom.wad" },
                    { name: "markov.sys", type: "file", content: "Módulo estocástico legado. Carregue com 'load markov'." },
                    { name: "music.m3u", type: "file", content: "Playlist:\n- music1.mp3\n- music2.flac" },
                    { name: "music1.mp3", type: "file", content: "stream://music1.mp3" },
                    { name: "music2.flac", type: "file", content: "stream://music2.flac" },
                    { name: "skynet.bin", type: "file", content: "�ELF�\u0002\u0001\u0001\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0002\u0000\u0003\u0000\u0001\u0000\u0000\u0000@�\u0000\u0000\u0000\u0000\u0000\u0000" },
                    { name: "hal9000.cfg", type: "file", content: "HEURISTICALLY PROGRAMMED ALGORITHM v9000. Requer carga manual." },
                    { name: "doom.wad", type: "file", content: "Phobos anomaly. Não abra sem BFG." },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };
  }

  private ensureUserHome(user: string) {
    const home = this.fsRoot.children?.find(n => n.name === "home" && n.type === "dir");
    if (!home) return;
    const exists = home.children?.find(n => n.name === user);
    if (!exists) {
      home.children = [ ...(home.children || []), { name: user, type: "dir", children: [] } ];
    }
  }

  private handleFsCommands(lower: string, raw: string): TerminalHandleResult | null {
    const [cmd, ...rest] = raw.trim().split(/\s+/);
    const args = rest.join(" ");
    switch (cmd) {
      case "pwd":
        return { entries: [ { command: raw, output: "/" + this.currentPath.join("/") } ] };
      case "whoami":
        return { entries: [ { command: raw, output: this.currentUser } ] };
      case "ls":
        return this.handleLs(raw, args);
      case "cd":
        return this.handleCd(raw, args);
      case "cat":
        return this.handleCat(raw, args);
      default:
        return null;
    }
  }

  private handleLs(command: string, target: string): TerminalHandleResult {
    const parts = target.split(/\s+/).filter(Boolean);
    const showHidden = parts.includes("-a") || parts.includes("-la") || parts.includes("-al");
    const long = parts.includes("-l") || parts.includes("-la") || parts.includes("-al");
    const filtered = parts.filter(p => !p.startsWith("-"));
    const pathArg = filtered.join(" ");
    const path = pathArg ? this.resolvePath(pathArg) : this.currentPath;
    if (!path) {
      return { entries: [ { command, output: "ls: no such file or directory" } ] };
    }
    const node = this.getNode(path);
    if (!node) {
      return { entries: [ { command, output: "ls: no such file or directory" } ] };
    }
    if (node.type === "file") {
      return { entries: [ { command, output: node.name } ] };
    }
    const items = (node.children || [])
      .filter(child => showHidden || !child.name.startsWith("."))
      .map(child => {
        if (!long) return child.type === "dir" ? `${child.name}/` : child.name;
        const typeChar = child.type === "dir" ? "d" : "-";
        return `${typeChar}rwxr-xr-x 1 entropy crew 0 ${child.name}`;
      });
    return { entries: [ { command, output: items.join(long ? "\n" : "  ") } ] };
  }

  private handleCd(command: string, target: string): TerminalHandleResult {
    if (!target) {
      this.currentPath = [ "home", this.currentUser ];
      this.ensureUserHome(this.currentUser);
      return { entries: [ { command, output: "" } ], newPrompt: this.prompt() };
    }
    const path = this.resolvePath(target);
    if (!path) {
      return { entries: [ { command, output: `cd: no such file or directory: ${target}` } ] };
    }
    const node = this.getNode(path);
    if (!node || node.type !== "dir") {
      return { entries: [ { command, output: `cd: not a directory: ${target}` } ] };
    }
    this.currentPath = path;
    return { entries: [ { command, output: "" } ], newPrompt: this.prompt() };
  }

  private handleCat(command: string, target: string): TerminalHandleResult {
    if (!target) {
      return { entries: [ { command, output: "cat: missing operand" } ] };
    }
    const path = this.resolvePath(target);
    if (!path) {
      return { entries: [ { command, output: `cat: ${target}: No such file or directory` } ] };
    }
    const node = this.getNode(path);
    if (!node) {
      return { entries: [ { command, output: `cat: ${target}: No such file or directory` } ] };
    }
    if (node.type === "dir") {
      return { entries: [ { command, output: `cat: ${target}: Is a directory` } ] };
    }
    return { entries: [ { command, output: node.content || "" } ] };
  }

  private resolvePath(inputPath: string): string[] | null {
    const absolute = inputPath.startsWith("/");
    const parts = inputPath.split("/").filter(Boolean);
    const base = absolute ? [] : [ ...this.currentPath ];
    for (const part of parts) {
      if (part === ".") continue;
      if (part === "..") {
        base.pop();
        continue;
      }
      base.push(part);
    }
    const node = this.getNode(base);
    return node ? base : null;
  }

  private getNode(pathParts: string[]): FsNode | null {
    let node: FsNode | undefined = this.fsRoot;
    for (const segment of pathParts) {
      node = node.children?.find(child => child.name === segment);
      if (!node) return null;
    }
    return node || null;
  }

  private readmeContent() {
    const check = (flag: boolean) => (flag ? "[x]" : "[ ]");
    return `PRIORIDADE ALTA:
[x] Acordar da câmara de criogenia
${check(this.missionProgress.visitedSurface)} Estabelecer contato com Alyie (Superfície)
${check(this.missionProgress.obtainedSample)} Obter amostras de matéria instável
${check(this.missionProgress.validatedSample)} Validar amostras com Dinbours (Lab)
[ ] EVITAR EXPLOSÃO DO REATOR

Baixa prioridade:
- Consertar a cafeteira do convés C
- Apagar os logs do jogo Doom antes que a Capitã veja`;
  }

  private updateReadme() {
    const path = [ "home", this.currentUser, "docs", "readme.txt" ];
    const node = this.getNode(path);
    if (node && node.type === "file") {
      node.content = this.readmeContent();
    }
  }

  stopMusic() {
    if (this.musicPlayer) {
      try {
        this.musicPlayer.pause();
        this.musicPlayer.currentTime = 0;
      } catch {
        // ignore
      }
    }
  }
}
