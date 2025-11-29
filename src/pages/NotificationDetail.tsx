import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { http } from "../api/client";
import { Panel } from "../components/ui/Panel";
import "./Home.css";

type Notification = {
  id: number;
  title: string;
  body?: string;
  viewed: boolean;
  created_at: string;
};

export function NotificationDetailPage() {
  const { id } = useParams();
  const [notification, setNotification] = useState<Notification | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!id) return;
      try {
        const res = await http.get(`/notifications/${id}`);
        const data = await res.json();
        if (res.ok && data) {
          setNotification(data);
          await http.patch(`/notifications/${id}/viewed`);
        } else {
          setError("Não foi possível carregar a notificação");
        }
      } catch (err) {
        console.error(err);
        setError("Não foi possível carregar a notificação");
      }
    })();
  }, [id]);

  return (
    <div className="home-shell">
      <div className="neon-frame">
        <div className="neon-frame-inner">
          <div className="neon-frame-content">
            <Panel eyebrow="Central" title={notification?.title || "Notificação"}>
              {error && <div className="error-banner">{error}</div>}
              {!error && notification && (
                <div className="stack">
                  {notification.body && <p className="muted">{notification.body}</p>}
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
