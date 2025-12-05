// frontend/src/components/game/locations/lab/InventoryOverlay.tsx

import React from "react";
import OreCard from "./OreCard";
import type { OreSummary } from "../../../../engine/models/entities";

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "radial-gradient(150% 150% at 50% 0%, rgba(99, 102, 241, 0.25) 0%, rgba(10, 14, 26, 0.92) 45%, rgba(5, 8, 14, 0.94) 100%)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
  backdropFilter: "blur(6px)",
};

const contentStyle: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(17, 24, 39, 0.9), rgba(12, 18, 30, 0.9))",
  borderRadius: "16px",
  padding: "28px",
  width: "90%",
  maxWidth: "1100px",
  maxHeight: "88%",
  overflow: "hidden",
  boxShadow: "0 0 32px rgba(0, 0, 0, 0.55)",
  position: "relative",
  border: "1px solid rgba(99, 102, 241, 0.35)",
};

const closeButtonStyle: React.CSSProperties = {
  position: "absolute",
  top: "14px",
  right: "16px",
  background: "transparent",
  border: "none",
  color: "#E2E8F0",
  fontSize: "1.5rem",
  cursor: "pointer",
  lineHeight: 1,
};

const gridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
  gap: "18px",
  marginTop: "18px",
};

const titleStyle: React.CSSProperties = {
  color: "#E2E8F0",
  fontSize: "1.6rem",
  marginBottom: "8px",
  textAlign: "left",
  fontFamily: "'Space Mono', monospace",
  letterSpacing: "0.04em",
};

const subtitleStyle: React.CSSProperties = {
  color: "#9CA3AF",
  fontSize: "0.95rem",
  marginBottom: "14px",
};

interface InventoryOverlayProps {
  ores: OreSummary[];
  onClose: () => void;
  onAnalyze: (oreId: string) => void;
}

const InventoryOverlay: React.FC<InventoryOverlayProps> = ({ ores, onClose, onAnalyze }) => {
  return (
    <div style={overlayStyle}>
      <div style={contentStyle}>
        <button style={closeButtonStyle} onClick={onClose} aria-label="Fechar inventário">&times;</button>
        <h2 style={titleStyle}>Inventário do Laboratório</h2>
        <p style={subtitleStyle}>Amostras catalogadas e prontas para processamento</p>
        <div style={{ ...gridStyle, overflowY: "auto", maxHeight: "70vh", paddingRight: 4 }}>
          {ores.length === 0 ? (
            <p style={{ color: "#E2E8F0", textAlign: "center", gridColumn: "1 / -1" }}>Nenhum minério armazenado.</p>
          ) : (
            ores.map((ore) => (
              <OreCard
                key={ore.id}
                ore={ore}
                onClick={() => onAnalyze(ore.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryOverlay;
