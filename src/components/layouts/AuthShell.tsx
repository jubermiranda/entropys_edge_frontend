import type { ReactNode } from "react";
import { AppIcon } from "../branding/Icon";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="app-shell">
      <main className="main-content">
        <div className="content-width auth-shell">
          <div className="auth-card">
            <header className="auth-header">
              <AppIcon size={36} />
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
