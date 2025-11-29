import { useAuth } from "../context/AuthContext";
import { Panel } from "../components/ui/Panel";
import { Button } from "../components/ui/Button";
import { NeonBanner } from "../components/branding/NeonBanner";
import "./Home.css";

export function HomePage() {
  const { user, logout } = useAuth();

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
            </Panel>
            <Panel className="priority-panel" eyebrow="Missão" title="Chamado Prioritário">
              <div className="stack">
                <p className="muted">
                  O comandante solicitou sua presença urgente. A estabilidade do reator depende das projeções de grafos que só você consegue rodar.
                </p>
                <p className="muted">
                  Embarque agora na missão com <span className="code-line">$init</span> e prepare o terminal para receber os pacotes de minério.
                </p>
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
