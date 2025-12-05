import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationsContext";
import { useGameSession } from "../../context/GameSessionContext";
import { AppIcon } from "../branding/Icon";
import { Terminal } from "../terminal/Terminal";
import { Bell, User as UserIcon } from "lucide-react";
import { WarpLoader } from "../game/animations/warploader/WarpLoader";
import { GameView } from "../game/GameView";
import { BootSequence } from "../game/animations/boot/BootSequence";
import { DoomOverlay } from "../game/overlays/DoomOverlay";

export function AppShell({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { unreadCount, refresh } = useNotifications();
  const {
    isActive: gameActive,
    showBoot,
    showWarp,
    showGame,
    showDoom,
    completeBootSequence,
    completeGameSequence,
    closeDoom,
    endgameDeciding,
    endgameOutcome,
  } =
    useGameSession();
  const navigate = useNavigate();
  const [terminalCollapsed, setTerminalCollapsed] = useState(false);
  const [terminalHeight, setTerminalHeight] = useState(30); // vh
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      void refresh();
    }
  }, [isAuthenticated, refresh]);

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      if (!dragRef.current) return;
      const { startY, startHeight } = dragRef.current;
      const delta = startY - event.clientY; // dragging up increases height
      const vhDelta = (delta / window.innerHeight) * 100;
      const nextHeight = Math.min(60, Math.max(30, startHeight + vhDelta));
      setTerminalHeight(nextHeight);
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  function openProfile() {
    navigate("/me");
  }

  function openNotifications() {
    navigate("/notifications");
  }

  function handleInit() {
    // warp handled by GameSession
  }

  function handleWarpComplete() {
    completeGameSequence();
  }

  function goHome() {
    navigate("/home");
  }

  return (
    <div className="app-shell">
      {showDoom && <DoomOverlay onClose={() => closeDoom()} />}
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
        {!showWarp && (
          <>
            <section className="main-view">
              <div className="content-width">
                {showGame || gameActive ? (
                  <div className="game-stage">
                    <GameView />
                    {!endgameDeciding && !endgameOutcome && (
                      <div
                        className={`terminal-overlay ${terminalCollapsed ? "collapsed" : ""}`}
                        style={
                          terminalCollapsed
                            ? undefined
                            : { height: `${terminalHeight}vh`, maxHeight: `${terminalHeight}vh`, minHeight: `${terminalHeight}vh` }
                        }
                      >
                        <div
                          className="terminal-resizer"
                          onMouseDown={e => {
                            dragRef.current = { startY: e.clientY, startHeight: terminalHeight };
                          }}
                        />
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
                    )}
                  </div>
                ) : (
                  children
                )}
              </div>
            </section>
            {/* Terminal hidden on non-game screens */}
          </>
        )}
      </div>
      {showBoot && <BootSequence onComplete={() => completeBootSequence()} />}
      {showWarp && !showBoot && <WarpLoader onComplete={handleWarpComplete} />}
    </div>
  );
}
