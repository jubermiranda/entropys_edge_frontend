import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { http } from "../../api/client";
import "./Terminal.css";
import { useGameSession } from "../../context/GameSessionContext";

type HistoryEntry = {
  command: string;
  output?: string;
};

let terminalBooted = false;

interface TerminalProps {
  onInit?: () => void;
}

export function Terminal({ onInit }: TerminalProps) {
  const { user } = useAuth();
  const { startGameSequence, handleGameCommand, isActive: gameActive } = useGameSession();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(!terminalBooted);
  const [booting, setBooting] = useState(!terminalBooted);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const promptLabel = "user@entropy-edge:~$";
  const dynamicPrompt = user ? `${user.name}@entropy-edge:~$` : promptLabel;

  useEffect(() => {
    const selection = window.getSelection();
    const hasSelection = selection && !selection.isCollapsed;
    if (!hasSelection) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [history]);

  useEffect(() => {
    if (terminalBooted) {
      setBooting(false);
      setBusy(false);
      return;
    }

    const logs = [
      { line: "[BOOT] initializing entropy drive ...", ok: false },
      { line: "[LINK] uplink to Lambda Horizon established ...", ok: true },
      { line: "[AUTH] verifying command deck clearance ...", ok: true },
      { line: "[GRAPH] loading Markov modules ...", ok: true },
      { line: "[SYS] synthesizing synthwave HUD ...", ok: true },
      { line: "system ready!", ok: false }
    ];

    const play = (index: number) => {
      if (index >= logs.length) {
        terminalBooted = true;
        setBooting(false);
        setBusy(false);
        // focus after boot completes to ensure input is ready
        window.setTimeout(() => inputRef.current?.focus(), 50);
        return;
      }
      const log = logs[index];
      appendEntry("", log.line);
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
  }, []);

  async function runCommand(value: string) {
    const command = value.trim();
    if (!command) return;

    if (command === "clear") {
      setHistory([]);
      setInput("");
      return;
    }

    setInput("");
    setBusy(true);

    if (!gameActive) {
      if (command === "help") {
        appendEntry(command, "help, status, compute, init, clear");
        setBusy(false);
        return;
      }

      if (command === "status") {
        appendEntry(command, "Systems nominal. Ready to process graph payloads.");
        setBusy(false);
        return;
      }

      if (command === "compute") {
        try {
          const response = await http.get("/compute");
          const data = await response.json();
          if (response.ok && typeof data?.value === "number") {
            appendEntry(command, `Result: ${data.value}`);
          } else {
            appendEntry(command, "Compute failed.");
          }
        } catch (error) {
          console.error(error);
          appendEntry(command, "Network error.");
        } finally {
          setBusy(false);
        }
        return;
      }

      if (command === "init") {
        appendEntry(command, "Initializing warp sequence...");
        setBusy(false);
        onInit?.();
        startGameSequence();
        return;
      }

      appendEntry(command, `command not found: ${command}`);
      setBusy(false);
      return;
    }

    // game mode
    const result = handleGameCommand(command);
    if (result.terminalOutput) {
      appendEntry(command, result.terminalOutput);
    }
    setBusy(false);
  }

  function appendEntry(command: string, output?: string) {
    setHistory(prev => [ ...prev, { command, output } ]);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    await runCommand(input);
  }

  function focusInput() {
    if (booting) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return; // preserve user selection
    inputRef.current?.focus();
  }

  return (
    <div className="terminal" onClick={focusInput}>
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
              ref={inputRef}
            />
          </form>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
