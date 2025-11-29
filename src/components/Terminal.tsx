import { useEffect, useRef, useState } from "react";
import { http } from "../api/client";
import "./Terminal.css";

type HistoryEntry = {
  command: string;
  output?: string;
};

const PROMPT = "user@entropy-edge:~$";

export function Terminal() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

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
      appendEntry(command, "help, status, compute, clear");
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

  return (
    <div className="terminal">
      <div className="terminal-header">
        <span className="pill">bash</span>
        <span className="chip">SCIFI GRAPH</span>
        <span className="chip status">ONLINE</span>
      </div>
      <div className="terminal-body">
        {history.map((entry, index) => (
          <div key={`${entry.command}-${index}`} className="terminal-row">
            <div className="prompt">{PROMPT}</div>
            <div className="command">{entry.command}</div>
            {entry.output && (
              <div className="output">
                {entry.output}
              </div>
            )}
          </div>
        ))}
        <form className="terminal-input-row" onSubmit={handleSubmit}>
          <span className="prompt">{PROMPT}</span>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
            placeholder="type a command and press enter"
          />
        </form>
        <div ref={endRef} />
      </div>
    </div>
  );
}
