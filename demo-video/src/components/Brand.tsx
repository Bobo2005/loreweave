import React from "react";
import { staticFile } from "remotion";
import { BRAND } from "../timeline";

export const LoreweaveLogo: React.FC<{ size?: number }> = ({ size = 38 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
    width={size}
    height={size}
    shapeRendering="crispEdges"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle
      cx="8"
      cy="8"
      r="7.2"
      fill="#f6f5f1"
      stroke="#0d0d0d"
      strokeWidth="1.2"
      shapeRendering="geometricPrecision"
    />
    <g transform="translate(2 2)">
      <rect x="3" y="1" width="6" height="2" fill="#d62828" />
      <rect x="4" y="0" width="4" height="1" fill="#d62828" />
      <rect x="2" y="3" width="8" height="1" fill="#a31d1d" />
      <rect x="3" y="4" width="6" height="3" fill="#f2c9a0" />
      <rect x="4" y="5" width="1" height="1" fill="#0d0d0d" />
      <rect x="7" y="5" width="1" height="1" fill="#0d0d0d" />
      <rect x="3" y="7" width="6" height="3" fill="#e8e8e8" />
      <rect x="4" y="10" width="4" height="1" fill="#e8e8e8" />
    </g>
  </svg>
);

export const GlobalStyles: React.FC = () => (
  <>
    <link rel="stylesheet" href={staticFile("fonts/fonts.css")} />
    <style>{`
      * { box-sizing: border-box; }
      body { margin: 0; font-family: 'Inter', system-ui, -apple-system, sans-serif; }
    `}</style>
  </>
);

export const dotGridStyle: React.CSSProperties = {
  backgroundColor: BRAND.bg,
  backgroundImage: `radial-gradient(${BRAND.dot} 1.3px, transparent 1.3px)`,
  backgroundSize: "14px 14px",
};

export const framedBoxStyle: React.CSSProperties = {
  border: `3px solid ${BRAND.ink}`,
  borderRadius: 22,
  background: BRAND.card,
  boxShadow: `0 0 0 5px ${BRAND.bg}, 0 0 0 7px ${BRAND.ink}, 0 18px 34px -16px rgba(0,0,0,0.35)`,
};

export const AppNavBar: React.FC<{
  active:
    | "index"
    | "graph"
    | "codex"
    | "timeline"
    | "quests"
    | "create"
    | "leaderboard"
    | "how";
  compact?: boolean;
}> = ({ active, compact = false }) => {
  const navItems: { key: typeof active; label: string }[] = [
    { key: "graph", label: "Graph" },
    { key: "codex", label: "Codex" },
    { key: "timeline", label: "Timeline" },
    { key: "quests", label: "Quests" },
    { key: "create", label: "Create" },
    { key: "leaderboard", label: "Leaderboard" },
    { key: "how", label: "How it works" },
  ];

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: compact ? "14px 20px" : "18px 36px",
        borderBottom: `2px solid rgba(13,13,13,0.08)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <LoreweaveLogo size={compact ? 30 : 36} />
        <span
          style={{
            fontWeight: 800,
            fontSize: compact ? 18 : 21,
            color: BRAND.ink,
            letterSpacing: "-0.02em",
          }}
        >
          Loreweave
        </span>
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: compact ? 10 : 11,
            fontWeight: 700,
            background: BRAND.lime,
            color: BRAND.ink,
            border: `2px solid ${BRAND.ink}`,
            borderRadius: 6,
            padding: "2px 7px",
          }}
        >
          GNO.LAND
        </span>
      </div>

      {!compact && (
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {navItems.map((item) => {
            const isActive = item.key === active;
            return (
              <span
                key={item.key}
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: isActive ? "#ffffff" : BRAND.ink,
                  background: isActive ? BRAND.ink : "transparent",
                  border: isActive ? `2px solid ${BRAND.ink}` : "2px solid transparent",
                  borderRadius: 999,
                  padding: isActive ? "4px 13px" : "4px 4px",
                }}
              >
                {item.label}
              </span>
            );
          })}
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              background: BRAND.ink,
              color: "#ffffff",
              borderRadius: 999,
              padding: "8px 16px",
              border: `2px solid ${BRAND.ink}`,
              boxShadow: `0 0 0 3px ${BRAND.bg}, 0 0 0 5px ${BRAND.ink}`,
              marginLeft: 6,
            }}
          >
            Open realm
          </span>
        </div>
      )}

      {compact && (
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 11,
            fontWeight: 700,
            background: BRAND.ink,
            color: "#ffffff",
            borderRadius: 999,
            padding: "5px 12px",
          }}
        >
          {active.toUpperCase()}
        </span>
      )}
    </div>
  );
};
