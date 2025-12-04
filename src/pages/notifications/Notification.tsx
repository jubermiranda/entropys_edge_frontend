import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { http } from "../../api/client";
import { Panel } from "../../components/ui/Panel";
import "../home/Home.css";
import { useNotifications } from "../../context/NotificationsContext";
import { useGameSession } from "../../context/GameSessionContext";
import { StartNotification } from "./StartNotification";

type Notification = {
  id: number | string;
  title: string;
  body?: string;
  viewed: boolean;
  notification_type?: string;
  created_at: string;
};

export function NotificationDetailPage() {
  const { id } = useParams();
  const [notification, setNotification] = useState<Notification | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { markViewed } = useNotifications();
  const { startGameSequence, showWarp, showGame } = useGameSession();

  useEffect(() => {
    (async () => {
      if (!id) return;
      if (id === "start") {
        setNotification({
          id: "start",
          title: "Chamado Prioritário",
          viewed: false,
          notification_type: "game_start",
          created_at: new Date().toISOString(),
        });
        return;
      }
      try {
        const res = await http.get(`/notifications/${id}`);
        const data = await res.json();
        if (res.ok && data) {
          setNotification(data);
          await http.patch(`/notifications/${id}/viewed`);
          markViewed();
        } else {
          setError("Não foi possível carregar a notificação");
        }
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar a notificação");
      }
    })();
  }, [id, markViewed]);

  return (
    <div className="home-shell">
      <div className="neon-frame">
        <div className="neon-frame-inner">
          <div className="neon-frame-content">
            <Panel
              eyebrow="Central"
              title={notification?.title || "Notificação"}
              className={notification ? `notification-detail ${notification.notification_type || "std"}` : undefined}
            >
              {error && <div className="error-banner">{error}</div>}
              {!error && notification && (
                <div className="stack">
                  {notification.notification_type === "game_start" ? (
                    <StartNotification
                      onStart={startGameSequence}
                      disabled={showWarp || showGame}
                      viewed={notification.viewed}
                    />
                  ) : (
                    notification.body && <pre className="notification-body detail">{notification.body}</pre>
                  )}
                  <span className="chip">{notification.viewed ? "Visualizada" : "Pendente"}</span>
                </div>
              )}
              {!notification && !error && <p className="muted small">Carregando...</p>}
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
