import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "./Terminal.css";
import { useGameSession } from "../../context/GameSessionContext";
import { TerminalEngine, type TerminalEntry } from "../../engine/TerminalEngine";

interface TerminalProps {
  onInit?: () => void;
}

export function Terminal({ onInit }: TerminalProps) {
  const { user } = useAuth();
  const { startGameSequence, handleGameCommand, isActive: gameActive, state, openDoom } = useGameSession();

  const sessionRef = useRef({
    gameActive,
    startGameSequence,
    handleGameCommand,
    user,
    openDoom,
  });
  sessionRef.current = { gameActive, startGameSequence, handleGameCommand, user, openDoom };

  const engineRef = useRef<TerminalEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new TerminalEngine({
      isGameActive: () => sessionRef.current.gameActive,
      startGame: () => {
        onInit?.();
        sessionRef.current.startGameSequence();
      },
      handleGameCommand: (input: string) => sessionRef.current.handleGameCommand(input),
      getUserName: () => sessionRef.current.user?.name || "operator",
      triggerGlitch: () => setShowGlitch(true),
      openDoom: () => {
        sessionRef.current.openDoom?.();
      },
    });
  }

  const engine = engineRef.current;
  const [history, setHistory] = useState<TerminalEntry[]>([]);
  const [input, setInput] = useState("");
  const historyIndexRef = useRef<number | null>(null);
  const commandLogRef = useRef<string[]>([]);
  const [busy, setBusy] = useState(!engine.hasBooted());
  const [booting, setBooting] = useState(!engine.hasBooted());
  const [showGlitch, setShowGlitch] = useState(false);
  const visitedSurfaceRef = useRef(false);
  const obtainedSampleRef = useRef(false);
  const validatedSampleRef = useRef(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const [promptLabel, setPromptLabel] = useState(engine.prompt());
  const dynamicPrompt = promptLabel;

  useEffect(() => {
    const selection = window.getSelection();
    const hasSelection = selection && !selection.isCollapsed;
    if (!hasSelection) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [history]);

  useEffect(() => {
    if (!sessionRef.current.gameActive) return;
    if (state.currentLocation === "SURFACE") {
      visitedSurfaceRef.current = true;
    }
    const hasSample =
      (state.inventory?.length ?? 0) > 0 ||
      (state.batches ?? []).some(b => (b.ores?.length ?? 0) > 0);
    if (hasSample) obtainedSampleRef.current = true;
    const hasAnalyzed = (state.inventory ?? []).some(o => (o.status ?? "raw") === "analyzed");
    if (hasAnalyzed) validatedSampleRef.current = true;
    engineRef.current?.updateMissionProgress({
      visitedSurface: visitedSurfaceRef.current,
      obtainedSample: obtainedSampleRef.current,
      validatedSample: validatedSampleRef.current,
    });
  }, [state]);

  useEffect(() => {
    if (engine.hasBooted()) {
      setBooting(false);
      setBusy(false);
      return;
    }

    const logs = engine.bootSequence();

    const play = (index: number) => {
      if (index >= logs.length) {
        engine.markBooted();
        setBooting(false);
        setBusy(false);
        window.setTimeout(() => inputRef.current?.focus(), 50);
        return;
      }
      const log = logs[index];
      appendEntries([ { command: "", output: log.line } ]);
      const delay = 250 + Math.random() * 600;
      const timerId = window.setTimeout(() => {
        if (log.ok) {
          setHistory(prev => {
            if (prev.length === 0) return prev;
            const copy = [ ...prev ];
            const last = copy[copy.length - 1];
            copy[copy.length - 1] = { ...last, output: `${last.output} [OK]` };
            return copy;
          });
        }
        const nextId = window.setTimeout(() => play(index + 1), 120);
        timersRef.current.push(nextId);
      }, delay);
      timersRef.current.push(timerId);
    };

    play(0);

    return () => {
      timersRef.current.forEach(id => clearTimeout(id));
      timersRef.current = [];
    };
  }, [engine]);

  useEffect(() => {
    if (!booting && !busy) {
      focusInput();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booting, busy]);

  useEffect(() => {
    if (!gameActive) {
      engine.stopMusic();
    }
    return () => {
      engine.stopMusic();
    };
  }, [gameActive, engine]);

  async function runCommand(value: string) {
    const command = value.trim();
    if (!command) return;

    commandLogRef.current = [ ...commandLogRef.current, command ];
    setInput("");
    setBusy(true);

    try {
      const result = await engine.handle(command);
      if (result.clear) {
        setHistory([]);
      }
      if (result.entries.length > 0) {
        appendEntries(result.entries);
      }
      if ((result as any).newPrompt) {
        setPromptLabel((result as any).newPrompt);
      } else {
        setPromptLabel(engine.prompt());
      }
    } catch (error) {
      console.error(error);
      appendEntries([ { command, output: "command failed to execute." } ]);
    } finally {
      setBusy(false);
      focusInput();
    }
  }

  function appendEntries(entries: TerminalEntry[]) {
    historyIndexRef.current = null;
    const timers: number[] = [];
    entries.forEach(entry => {
      const delay = entry.delay ?? 0;
      const timerId = window.setTimeout(() => {
        setHistory(prev => [ ...prev, { ...entry, delay: undefined } ]);
      }, delay);
      timers.push(timerId);
    });
    timersRef.current.push(...timers);
  }

  function commonPrefix(strings: string[]) {
    if (strings.length === 0) return "";
    let prefix = strings[0];
    for (const s of strings.slice(1)) {
      let i = 0;
      while (i < prefix.length && i < s.length && prefix[i] === s[i]) {
        i += 1;
      }
      prefix = prefix.slice(0, i);
      if (!prefix) break;
    }
    return prefix;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    await runCommand(input);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const log = commandLogRef.current;
    if (event.key === "Tab") {
      event.preventDefault();
      const completions = engineRef.current?.complete(input) || [];
      const basePrefix = input.includes(" ")
        ? input.slice(0, input.lastIndexOf(" ") + 1)
        : "";
      if (completions.length === 0) return;
      if (completions.length === 1) {
        const suggestion = completions[0];
        const needsTrailing = suggestion.endsWith("/") ? "" : " ";
        setInput(basePrefix + suggestion + needsTrailing);
        return;
      }
      const prefix = commonPrefix(completions);
      const currentFragment = input.slice(basePrefix.length);
      if (prefix && prefix.length > currentFragment.length) {
        setInput(basePrefix + prefix);
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (log.length === 0) return;
      const current = historyIndexRef.current;
      const next = current === null ? log.length - 1 : Math.max(current - 1, 0);
      const cmd = log[next] ?? "";
      historyIndexRef.current = next;
      setInput(cmd);
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const current = historyIndexRef.current;
      if (current === null) return;
      const next = current + 1;
      if (next >= log.length) {
        historyIndexRef.current = null;
        setInput("");
        return;
      }
      const cmd = log[next] ?? "";
      historyIndexRef.current = next;
      setInput(cmd);
    }
  }

  function focusInput() {
    if (booting) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return;
    inputRef.current?.focus();
  }

  return (
    <div className="terminal" onClick={focusInput}>
      {showGlitch && <div className="terminal-glitch" onAnimationEnd={() => setShowGlitch(false)} />}
      <div className="terminal-body">
        {history.map((entry, index) => (
          <div key={`${entry.command}-${entry.output}-${index}`} className="terminal-row">
            {entry.command && <div className="prompt">{dynamicPrompt}</div>}
            {entry.command && <div className="command">{entry.command}</div>}
            {entry.output && <div className="output">{entry.output}</div>}
          </div>
        ))}
        {!booting && (
          <form className="terminal-input-row" onSubmit={handleSubmit}>
            <span className="prompt">{dynamicPrompt}</span>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              disabled={busy}
              onKeyDown={handleKeyDown}
              ref={inputRef}
            />
          </form>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
