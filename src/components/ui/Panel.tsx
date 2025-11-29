import type { ReactNode } from "react";

interface PanelProps {
  title?: string;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({ title, eyebrow, actions, children, className }: PanelProps) {
  return (
    <div className={["panel", className].filter(Boolean).join(" ")}>
      {(eyebrow || title || actions) && (
        <header className="panel-header" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && <h2>{title}</h2>}
          </div>
          {actions && <div className="button-row">{actions}</div>}
        </header>
      )}
      <div style={{ marginTop: (eyebrow || title || actions) ? 12 : 0 }}>{children}</div>
    </div>
  );
}
