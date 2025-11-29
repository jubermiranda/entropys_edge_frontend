import type { ReactNode } from "react";
import logo from "../../assets/react.svg";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="app-shell">
      <main className="main-content">
        <div className="content-width auth-shell">
          <div className="auth-card">
            <header style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <img src={logo} alt="logo" width={28} height={28} />
              <div>
                <p className="eyebrow" style={{ margin: 0 }}>
                  Entropy&apos;s Edge
                </p>
                <h1 style={{ margin: 0 }}>{title}</h1>
              </div>
            </header>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
