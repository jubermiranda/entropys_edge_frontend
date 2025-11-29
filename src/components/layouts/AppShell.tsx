import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";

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
          <span className="pill">SCIFI GRAPH</span>
          <span>Entropy&apos;s Edge</span>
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
      <main className="main-content">
        <div className="content-width">{children}</div>
      </main>
    </div>
  );
}
