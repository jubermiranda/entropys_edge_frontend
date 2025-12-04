// frontend/src/components/game/locations/lab/OreCard.tsx

import React from "react";
import type { OreSummary } from "../../../../engine/models/entities";

interface OreCardProps {
  ore: OreSummary;
}

const OreCard: React.FC<OreCardProps> = ({ ore }) => {
  const getStatusStyles = (status: OreSummary["status"]) => {
    switch (status) {
      case "raw":
        return {
          borderColor: "#F59E0B", // Amber
          backgroundColor: "rgba(245, 158, 11, 0.1)",
          boxShadow: "0 0 8px rgba(245, 158, 11, 0.5)",
        };
      case "processed":
        return {
          borderColor: "#10B981", // Emerald
          backgroundColor: "rgba(16, 185, 129, 0.1)",
          boxShadow: "0 0 8px rgba(16, 185, 129, 0.5)",
        };
      case "analyzed": // Assuming 'analyzed' is a status we might use for the frontend display
        return {
          borderColor: "#3B82F6", // Blue
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          boxShadow: "0 0 8px rgba(59, 130, 246, 0.5)",
        };
      default:
        return {
          borderColor: "#6B7280", // Gray
          backgroundColor: "rgba(107, 114, 128, 0.1)",
        };
    }
  };

  const cardStyle: React.CSSProperties = {
    border: "1px solid",
    borderRadius: "8px",
    padding: "16px",
    fontFamily: "'Courier New', Courier, monospace",
    cursor: "pointer",
    transition: "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
    ...getStatusStyles(ore.status),
  };

  const nameStyle: React.CSSProperties = {
    fontSize: "1.25rem",
    fontWeight: "bold",
    marginBottom: "8px",
    color: "#E2E8F0", // Light gray for text
  };

  const statusTagStyle: React.CSSProperties = {
    display: "inline-block",
    padding: "4px 8px",
    borderRadius: "12px",
    fontSize: "0.75rem",
    fontWeight: "bold",
    textTransform: "uppercase",
    color: "#FFFFFF",
    backgroundColor: getStatusStyles(ore.status).borderColor, // Use border color for tag bg
  };

  const handleClick = () => {
    console.log(`Card clicked: ${ore.id}`);
    // Future: implement action on click, e.g., open ore details
  };

  return (
    <div style={cardStyle} onClick={handleClick} className="ore-card">
      <div style={nameStyle}>{ore.name || ore.id}</div>
      <div style={statusTagStyle}>
        {ore.status === "processing" ? (
          <span className="loading-dots">
            processing<span className="dots">...</span>
          </span>
        ) : (
          ore.status
        )}
      </div>
    </div>
  );
};

export default OreCard;
