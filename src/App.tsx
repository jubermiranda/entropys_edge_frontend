import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./theme";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LoginPage } from "./pages/Login";
import { SignupPage } from "./pages/Signup";
import { HomePage } from "./pages/home/Home";
import { AppShell } from "./components/layouts/AppShell";
import { ProfilePage } from "./pages/Profile";
import { NotificationsPage } from "./pages/notifications/Index";
import { NotificationDetailPage } from "./pages/notifications/Notification";
import { NotificationsProvider } from "./context/NotificationsContext";
import { GameSessionProvider } from "./context/GameSessionContext";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <NotificationsProvider>
                    <GameSessionProvider>
                      <AppShell>
                        <HomePage />
                      </AppShell>
                    </GameSessionProvider>
                  </NotificationsProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/me"
              element={
                <ProtectedRoute>
                  <NotificationsProvider>
                    <GameSessionProvider>
                      <AppShell>
                        <ProfilePage />
                      </AppShell>
                    </GameSessionProvider>
                  </NotificationsProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <NotificationsProvider>
                    <GameSessionProvider>
                      <AppShell>
                        <HomePage />
                      </AppShell>
                    </GameSessionProvider>
                  </NotificationsProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsProvider>
                    <GameSessionProvider>
                      <AppShell>
                        <NotificationsPage />
                      </AppShell>
                    </GameSessionProvider>
                  </NotificationsProvider>
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications/:id"
              element={
                <ProtectedRoute>
                  <NotificationsProvider>
                    <GameSessionProvider>
                      <AppShell>
                        <NotificationDetailPage />
                      </AppShell>
                    </GameSessionProvider>
                  </NotificationsProvider>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
