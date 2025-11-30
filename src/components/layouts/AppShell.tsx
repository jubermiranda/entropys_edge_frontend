import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationsContext";
import { useGameSession } from "../../context/GameSessionContext";
import { AppIcon } from "../branding/Icon";
import { Terminal } from "../terminal/Terminal";
import { Bell, User as UserIcon } from "lucide-react";
import { WarpLoader } from "../warploader/WarpLoader";
import { GameView } from "../game/GameView";

export function AppShell({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { unreadCount, refresh } = useNotifications();
  const { isActive: gameActive } = useGameSession();
  const navigate = useNavigate();
  const [showWarp, setShowWarp] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const [hideShell, setHideShell] = useState(false);
  const [terminalCollapsed, setTerminalCollapsed] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      void refresh();
    }
  }, [isAuthenticated, refresh]);

  function openProfile() {
    navigate("/me");
  }

  function openNotifications() {
    navigate("/notifications");
  }

  function handleInit() {
    setShowWarp(true);
    setHideShell(true);
  }

  function handleWarpComplete() {
    setShowWarp(false);
    setShowGame(true);
    setHideShell(false);
  }

  function goHome() {
    navigate("/home");
  }

  return (
    <div className="app-shell">
      {!showGame && (
        <header className="top-bar">
          <button className="logo logo-button" onClick={goHome}>
            <AppIcon size={32} />
            <div className="logo-text-single">ENTROPY&apos;S EDGE &gt; SCIFI GRAPH PROTOCOL</div>
          </button>
          <div className="button-row">
            {isAuthenticated && (
              <>
                <button
                  className={`icon-button ${unreadCount > 0 ? "notification-alert" : ""}`}
                  aria-label="Notificações"
                  onClick={openNotifications}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
                </button>
                <button className="icon-button" aria-label="Perfil" onClick={openProfile}>
                  <UserIcon size={18} />
                </button>
              </>
            )}
          </div>
        </header>
      )}

      <div className="split-shell">
        {!showWarp && !hideShell && (
          <>
            <section className="main-view">
              <div className="content-width">
                {showGame || gameActive ? (
                  <div className="game-stage">
                    <GameView />
                    <div className={`terminal-overlay ${terminalCollapsed ? "collapsed" : ""}`}>
                      <button
                        className="terminal-toggle"
                        onClick={() => setTerminalCollapsed(prev => !prev)}
                        aria-label="Toggle terminal"
                        type="button"
                      >
                        {terminalCollapsed ? "▲ Terminal" : "▼ Terminal"}
                      </button>
                      <Terminal onInit={handleInit} />
                    </div>
                  </div>
                ) : (
                  children
                )}
              </div>
            </section>
            {!showGame && !gameActive && (
              <section className="terminal-pane">
                <div className="content-width">
                  <Terminal onInit={handleInit} />
                </div>
              </section>
            )}
          </>
        )}
      </div>
      {showWarp && <WarpLoader onComplete={handleWarpComplete} />}
    </div>
  );
}
