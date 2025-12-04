/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { http } from "../api/client";
import { useAuth } from "./AuthContext";

interface NotificationContextValue {
  unreadCount: number;
  refresh: () => Promise<void>;
  markViewed: () => void;
}

const NotificationsContext = createContext<NotificationContextValue | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await http.get("/notifications");
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        const unread = data.filter((n: { viewed?: boolean }) => !n.viewed).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error("Failed to load notifications", err);
    }
  }, [isAuthenticated]);

  const markViewed = () => {
    setUnreadCount(prev => (prev > 0 ? prev - 1 : 0));
  };

  useEffect(() => {
    if (!isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUnreadCount(0);
      return;
    }
    void refresh();
  }, [isAuthenticated, refresh]);

  return (
    <NotificationsContext.Provider value={{ unreadCount, refresh, markViewed }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error("useNotifications must be used within NotificationsProvider");
  }
  return ctx;
}
