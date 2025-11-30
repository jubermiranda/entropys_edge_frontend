import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { http } from "../api/client";
import "./Terminal.css";

type HistoryEntry = {
  command: string;
  output?: string;
};

interface TerminalProps {
  onInit?: () => void;
}

export function Terminal({ onInit }: TerminalProps) {
  const { user } = useAuth();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const promptLabel = "user@entropy-edge:~$";
  const dynamicPrompt = user ? `${user.name}@entropy-edge:~$` : promptLabel;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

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
      return;
    }

    appendEntry(command, `command not found: ${command}`);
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
    inputRef.current?.focus();
  }

  return (
    <div className="terminal" onClick={focusInput}>
      <div className="terminal-body">
        {history.map((entry, index) => (
          <div key={`${entry.command}-${index}`} className="terminal-row">
            <div className="prompt">{dynamicPrompt}</div>
            <div className="command">{entry.command}</div>
            {entry.output && <div className="output">{entry.output}</div>}
          </div>
        ))}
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
        <div ref={endRef} />
      </div>
    </div>
  );
}
