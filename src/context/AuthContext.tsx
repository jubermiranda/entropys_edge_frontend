import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { http, registerRefreshHandler, setAccessToken } from "../api/client";

interface User {
  id: number;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, passwordConfirmation: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function resolveAuthPayload(payload: unknown): { user?: User; accessToken?: string } | undefined {
  if (!isRecord(payload)) return undefined;
  const { user, accessToken } = payload;
  if (!user || typeof accessToken !== "string") return undefined;
  if (!isRecord(user)) return undefined;
  if (typeof user.id !== "number" || typeof user.email !== "string" || typeof user.name !== "string") return undefined;
  return { user: { id: user.id, email: user.email, name: user.name }, accessToken };
}

function parseMessage(payload: unknown, fallback: string) {
  if (typeof payload === "string") return payload;
  if (isRecord(payload)) {
    const { message, error } = payload;
    if (typeof message === "string") return message;
    if (typeof error === "string") return error;
  }
  return fallback;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!user;
  const refreshInFlight = useRef<Promise<boolean> | null>(null);

  const applyAuthPayload = useCallback((payload: { user?: User; accessToken?: string } | undefined) => {
    if (!payload) return;
    if (payload.accessToken) {
      setAccessToken(payload.accessToken);
    }
    if (payload.user) {
      setUser(payload.user);
    }
  }, []);

  const clearAuth = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshAccessToken = useCallback(async () => {
    if (!refreshInFlight.current) {
      refreshInFlight.current = (async () => {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3000"}/refresh`, {
            method: "POST",
            credentials: "include",
          });
          if (!response.ok) {
            clearAuth();
            return false;
          }
          const data = await response.json();
          applyAuthPayload(resolveAuthPayload(data));
          return true;
        } catch (error) {
          console.error("Refresh token request failed:", error);
          clearAuth();
          return false;
        } finally {
          refreshInFlight.current = null;
        }
      })();
    }
    return refreshInFlight.current;
  }, [applyAuthPayload, clearAuth]);

  useEffect(() => {
    registerRefreshHandler(refreshAccessToken);
  }, [refreshAccessToken]);

  const checkAuth = useCallback(async () => {
    try {
      const response = await http.get("/me");
      if (response.ok) {
        const data = await response.json();
        if (isRecord(data) && isRecord(data.user)) {
          const { id, name, email } = data.user;
          if (typeof id === "number" && typeof name === "string" && typeof email === "string") {
            setUser({ id, name, email });
            return true;
          }
        }
      }
    } catch (error) {
      console.error("Auth check failed:", error);
    }
    clearAuth();
    return false;
  }, [clearAuth]);

  useEffect(() => {
    (async () => {
      await checkAuth();
      setIsLoading(false);
    })();
  }, [checkAuth]);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await http.post("/login", { email, password });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(parseMessage(body, "Login failed"));
      }
      applyAuthPayload(resolveAuthPayload(body));
    },
    [applyAuthPayload],
  );

  const signup = useCallback(
    async (name: string, email: string, password: string, passwordConfirmation: string) => {
      const response = await http.post("/signup", {
        user: { name, email, password, password_confirmation: passwordConfirmation },
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(parseMessage(body, "Signup failed"));
      }
      applyAuthPayload(resolveAuthPayload(body));
    },
    [applyAuthPayload],
  );

  const logout = useCallback(async () => {
    try {
      await http.del("/logout");
    } catch {
      // ignore network hiccups
    }
    clearAuth();
  }, [clearAuth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        signup,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
