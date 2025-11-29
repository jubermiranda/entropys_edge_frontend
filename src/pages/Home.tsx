import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { http } from "../api/client";
import { Panel } from "../components/ui/Panel";
import { Button } from "../components/ui/Button";
import { NeonBanner } from "../components/branding/NeonBanner";
import "./Home.css";

export function HomePage() {
  const { user, logout } = useAuth();
  const [computeValue, setComputeValue] = useState<number | null>(null);
  const [computeError, setComputeError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const response = await http.get("/compute");
        const data = await response.json();
        if (response.ok && typeof data?.value === "number") {
          setComputeValue(data.value);
        } else {
          setComputeError("Falha ao obter resultado");
        }
      } catch (error) {
        console.error(error);
        setComputeError("Erro de rede");
      }
    })();
  }, []);

  return (
    <div className="home-shell">
      <NeonBanner />
      <div className="neon-frame">
        <div className="neon-frame-inner">
          <div className="neon-frame-content">
            <Panel eyebrow="Bridge" title="Hello, Commander">
              <div className="hero">
                <p className="muted">Bem-vindo ao protocolo SCIFI Graph.</p>
                <h2 style={{ margin: 0 }}>
                  {user ? `Operador: ${user.name}` : "Operador não identificado"}
                </h2>
                <p className="code-line">status: online</p>
              </div>
              <div className="stack">
                <div className="chip">API result: {computeValue ?? "..."}</div>
                {computeError && <div className="error-banner">{computeError}</div>}
                <p className="muted small">Valor fixo retornado pelo backend para validar o fluxo: 7 * 6.</p>
                <div className="button-row">
                  <Button variant="ghost" onClick={logout}>
                    Sair
                  </Button>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
