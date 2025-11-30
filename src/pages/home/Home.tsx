import { useAuth } from "../../context/AuthContext";
import { Panel } from "../../components/ui/Panel";
import { NeonBanner } from "../../components/branding/NeonBanner";
import "./Home.css";

export function HomePage() {
  const { user } = useAuth();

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
          </div>
        </div>
      </div>
    </div>
  );
}
