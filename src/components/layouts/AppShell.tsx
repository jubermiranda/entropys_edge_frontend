import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { AppIcon } from "../branding/Icon";
import { Terminal } from "../Terminal";

export function AppShell({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="logo">
          <AppIcon size={32} />
          <div className="logo-text">
            <span className="pill">SCIFI GRAPH</span>
            <span>Entropy&apos;s Edge</span>
          </div>
        </div>
        <div className="button-row">
          {isAuthenticated && user && <span className="chip">Logged as {user.name}</span>}
          {isAuthenticated && (
            <Button variant="ghost" onClick={handleLogout}>
              Sair
            </Button>
          )}
        </div>
      </header>
      <div className="split-shell">
        <section className="main-view">
          <div className="content-width">{children}</div>
        </section>
        <section className="terminal-pane">
          <div className="content-width">
            <Terminal />
          </div>
        </section>
      </div>
    </div>
  );
}
