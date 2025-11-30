import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { http } from "../../api/client";
import { Panel } from "../../components/ui/Panel";
import "../home/Home.css";

type Notification = {
  id: number;
  title: string;
  body?: string;
  viewed: boolean;
  notification_type?: string;
  created_at: string;
};

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const res = await http.get("/notifications");
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
          setNotifications(data);
        } else {
          setError("Erro ao carregar notificações");
        }
      } catch (err) {
        console.error(err);
        setError("Erro ao carregar notificações");
      }
    })();
  }, []);

  return (
    <div className="home-shell">
      <div className="neon-frame">
        <div className="neon-frame-inner">
          <div className="neon-frame-content">
            <Panel eyebrow="Central" title="Notificações">
              {error && <div className="error-banner">{error}</div>}
              <div className="stack" style={{ maxHeight: 400, overflow: "auto" }}>
                {notifications.map(n => (
                  <div
                    key={n.id}
                    className={`notification-row ${n.notification_type || "std"}`}
                    onClick={() => navigate(`/notifications/${n.id}`)}
                  >
                    <div>
                      <div className="notification-title">{n.title}</div>
                      {n.body && <div className="notification-body">{n.body}</div>}
                    </div>
                    {!n.viewed && <span className="notification-pill-new">NOVO</span>}
                  </div>
                ))}
                {notifications.length === 0 && !error && <p className="muted small">Nenhuma notificação.</p>}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
