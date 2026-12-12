import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, ENTITY_TYPES } from "../timeline";
import { AppNavBar, dotGridStyle, framedBoxStyle } from "../components/Brand";
import { AnimatedCursor } from "../components/Chrome";

interface GraphNode {
  id: string;
  name: string;
  type: keyof typeof ENTITY_TYPES;
  x: number;
  y: number;
  canon: boolean;
  world: "aetheria" | "gnome-tavern";
}

interface GraphEdge {
  from: string;
  to: string;
  label: string;
  world: "aetheria" | "gnome-tavern";
}

const NODES: GraphNode[] = [
  // Aetheria
  { id: "aria", name: "Aria the Wanderer", type: "character", x: 245, y: 175, canon: true, world: "aetheria" },
  { id: "woods", name: "Whispering Woods", type: "place", x: 465, y: 145, canon: true, world: "aetheria" },
  { id: "veyra", name: "Archivist Veyra", type: "character", x: 355, y: 295, canon: true, world: "aetheria" },
  { id: "citadel", name: "Citadel of Glass", type: "place", x: 545, y: 295, canon: true, world: "aetheria" },
  { id: "shattering", name: "The Shattering", type: "event", x: 165, y: 310, canon: true, world: "aetheria" },
  { id: "loom", name: "Order of the Loom", type: "faction", x: 365, y: 428, canon: true, world: "aetheria" },
  { id: "compass", name: "Starthread Compass", type: "item", x: 140, y: 105, canon: false, world: "aetheria" },
  { id: "kaelen", name: "Kaelen the Hollow", type: "character", x: 585, y: 190, canon: false, world: "aetheria" },
  // The Gnome Tavern
  { id: "barkeep", name: "The Barkeep", type: "character", x: 255, y: 185, canon: true, world: "gnome-tavern" },
  { id: "hall", name: "Gnome Tavern Hall", type: "place", x: 455, y: 165, canon: true, world: "gnome-tavern" },
  { id: "jae", name: "Jae the Architect", type: "character", x: 230, y: 325, canon: true, world: "gnome-tavern" },
  { id: "hackathon", name: "Gnome Tavern Hackathon", type: "event", x: 450, y: 320, canon: true, world: "gnome-tavern" },
  { id: "adena", name: "Adena Signet", type: "item", x: 575, y: 245, canon: true, world: "gnome-tavern" },
  { id: "gnomcp", name: "gnomcp Conduit", type: "item", x: 345, y: 415, canon: false, world: "gnome-tavern" },
];

const EDGES: GraphEdge[] = [
  { from: "aria", to: "woods", label: "lives_in", world: "aetheria" },
  { from: "aria", to: "veyra", label: "allied_with", world: "aetheria" },
  { from: "veyra", to: "citadel", label: "guards", world: "aetheria" },
  { from: "aria", to: "shattering", label: "survived", world: "aetheria" },
  { from: "veyra", to: "loom", label: "member_of", world: "aetheria" },
  { from: "aria", to: "compass", label: "carries", world: "aetheria" },
  { from: "kaelen", to: "citadel", label: "threatens", world: "aetheria" },
  // Gnome Tavern
  { from: "barkeep", to: "hall", label: "stewards", world: "gnome-tavern" },
  { from: "jae", to: "hackathon", label: "inspired", world: "gnome-tavern" },
  { from: "hackathon", to: "hall", label: "hosted_at", world: "gnome-tavern" },
  { from: "adena", to: "hall", label: "used_in", world: "gnome-tavern" },
  { from: "gnomcp", to: "hackathon", label: "built_for", world: "gnome-tavern" },
];

export const Scene2Graph: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timeline milestones (sceneLocalFrame 0..840)
  // 0..135: Aetheria
  // 135..275: Switch to The Gnome Tavern
  // 275..840: Back to Aetheria
  // 390+: Toggle Canon only ON
  // 445+: Toggle Always show edge labels ON
  // 545+: Click Aria the Wanderer -> Inspector opens + camera push-in
  const world: "aetheria" | "gnome-tavern" =
    frame >= 135 && frame < 275 ? "gnome-tavern" : "aetheria";
  const canonOnly = frame >= 390;
  const showLabels = frame >= 445;
  const selectedId = frame >= 545 ? "aria" : null;

  const visibleNodes = NODES.filter(
    (n) => n.world === world && (!canonOnly || n.canon)
  );
  const visibleIds = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = EDGES.filter(
    (e) => e.world === world && visibleIds.has(e.from) && visibleIds.has(e.to)
  );

  // Smooth camera zoom inside the graph canvas itself (never clips page header/edges)
  const graphScale = interpolate(frame, [0, 520, 580, 800, 840], [1, 1, 1.09, 1.09, 1], {
    extrapolateRight: "clamp",
  });

  // Animated cursor coordinates (desktop layout)
  const cursorX = interpolate(
    frame,
    [0, 120, 145, 260, 285, 375, 435, 535, 650],
    [980, 1520, 1520, 1345, 1345, 455, 635, 430, 430],
    { extrapolateRight: "clamp" }
  );
  const cursorY = interpolate(
    frame,
    [0, 120, 145, 260, 285, 375, 435, 535, 650],
    [320, 142, 142, 142, 142, 224, 224, 432, 432],
    { extrapolateRight: "clamp" }
  );

  const lastClick =
    frame >= 545
      ? 545
      : frame >= 445
      ? 445
      : frame >= 390
      ? 390
      : frame >= 275
      ? 275
      : frame >= 135
      ? 135
      : undefined;

  const inspAnim = spring({
    frame: Math.max(0, frame - 545),
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        ...dotGridStyle,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <AppNavBar active="graph" compact={isVertical} />

      <div style={{ padding: isVertical ? "22px 22px" : "22px 48px" }}>
        {/* Header + World Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 14,
            marginBottom: 12,
          }}
        >
          <h1
            style={{
              fontFamily: "'Archivo Black', sans-serif",
              fontSize: isVertical ? 40 : 48,
              color: BRAND.ink,
              margin: 0,
            }}
          >
            The constellation.
          </h1>

          <div style={{ display: "flex", gap: 10 }}>
            {[
              { id: "aetheria", label: "Aetheria" },
              { id: "gnome-tavern", label: "The Gnome Tavern" },
            ].map((w) => {
              const active = world === w.id;
              return (
                <span
                  key={w.id}
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 13.5,
                    fontWeight: 700,
                    padding: "8px 16px",
                    borderRadius: 999,
                    border: `2.5px solid ${BRAND.ink}`,
                    background: active ? BRAND.ink : BRAND.card,
                    color: active ? "#ffffff" : BRAND.ink,
                  }}
                >
                  {w.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Toolbar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 18,
            marginBottom: 18,
            fontSize: 14.5,
            fontWeight: 600,
            color: BRAND.ink,
          }}
        >
          <div
            style={{
              background: BRAND.card,
              border: `2px solid ${BRAND.ink}`,
              borderRadius: 10,
              padding: "7px 14px",
              width: isVertical ? 220 : 280,
              color: BRAND.muted,
              fontSize: 14,
            }}
          >
            Search entities…
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: 5,
                border: `2px solid ${BRAND.ink}`,
                background: canonOnly ? BRAND.gold : BRAND.card,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              {canonOnly ? "✓" : ""}
            </span>
            Canon only
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: 5,
                border: `2px solid ${BRAND.ink}`,
                background: showLabels ? BRAND.lime : BRAND.card,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 800,
              }}
            >
              {showLabels ? "✓" : ""}
            </span>
            Always show edge labels
          </div>

          {!isVertical && (
            <span style={{ color: BRAND.muted, fontSize: 13 }}>
              Drag nodes. Double-click to pin. Click to inspect.
            </span>
          )}
        </div>

        {/* Main Split: Graph Frame + Node Inspector */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "1.45fr 1fr",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          {/* Graph SVG Container */}
          <div
            style={{
              ...framedBoxStyle,
              height: isVertical ? 540 : 570,
              position: "relative",
              backgroundImage: `radial-gradient(${BRAND.dot} 1px, transparent 1px)`,
              backgroundSize: "12px 12px",
            }}
          >
            <svg
              viewBox="0 0 700 490"
              style={{
                width: "100%",
                height: "100%",
                transform: `scale(${graphScale})`,
                transformOrigin: "38% 40%",
              }}
            >
              {/* Directed Edges */}
              {visibleEdges.map((edge) => {
                const a = visibleNodes.find((n) => n.id === edge.from)!;
                const b = visibleNodes.find((n) => n.id === edge.to)!;
                const isHighlight =
                  selectedId && (edge.from === selectedId || edge.to === selectedId);
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g key={`${edge.from}-${edge.to}`}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={isHighlight ? BRAND.red : BRAND.ink}
                      strokeWidth={isHighlight ? 4 : 2.5}
                      strokeOpacity={selectedId && !isHighlight ? 0.28 : 0.85}
                    />
                    {(showLabels || isHighlight) && (
                      <g transform={`translate(${mx}, ${my})`}>
                        <rect
                          x={-44}
                          y={-12}
                          width={88}
                          height={22}
                          rx={6}
                          fill={isHighlight ? BRAND.ink : BRAND.card}
                          stroke={BRAND.ink}
                          strokeWidth="1.5"
                        />
                        <text
                          textAnchor="middle"
                          y={4}
                          fontSize="11.5"
                          fontFamily="Space Mono, monospace"
                          fontWeight="700"
                          fill={isHighlight ? "#ffffff" : BRAND.ink}
                        >
                          {edge.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {visibleNodes.map((n, idx) => {
                const meta = ENTITY_TYPES[n.type];
                const isSel = selectedId === n.id;
                const bob = Math.sin(frame / 20 + idx * 1.1) * 2.5;
                return (
                  <g key={n.id} transform={`translate(${n.x}, ${n.y + bob})`}>
                    {/* Gold Canon Ring */}
                    {n.canon && (
                      <circle
                        r={isSel ? 36 : 31}
                        fill="none"
                        stroke={BRAND.gold}
                        strokeWidth={isSel ? 6 : 4.5}
                      />
                    )}
                    <circle
                      r={isSel ? 28 : 24}
                      fill={meta.color}
                      stroke={BRAND.ink}
                      strokeWidth="3.5"
                    />
                    <text
                      textAnchor="middle"
                      y={7}
                      fontFamily="Archivo Black, sans-serif"
                      fontSize="18"
                      fill={meta.textColor}
                    >
                      {meta.badge}
                    </text>
                    <text
                      textAnchor="middle"
                      y={46}
                      fontFamily="Inter, sans-serif"
                      fontSize="13.5"
                      fontWeight="700"
                      fill={BRAND.ink}
                    >
                      {n.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Node Inspector */}
          <div
            style={{
              ...framedBoxStyle,
              padding: "24px 26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {selectedId ? (
              <div style={{ opacity: inspAnim }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 12,
                      fontWeight: 700,
                      background: BRAND.purple,
                      color: "#ffffff",
                      border: `2px solid ${BRAND.ink}`,
                      borderRadius: 8,
                      padding: "3px 10px",
                    }}
                  >
                    CHARACTER
                  </span>
                  <span
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 12,
                      fontWeight: 700,
                      background: BRAND.gold,
                      color: BRAND.ink,
                      border: `2px solid ${BRAND.ink}`,
                      borderRadius: 8,
                      padding: "3px 10px",
                    }}
                  >
                    ★ CANON LOCKED
                  </span>
                </div>

                <h2
                  style={{
                    fontFamily: "'Archivo Black', sans-serif",
                    fontSize: 30,
                    color: BRAND.ink,
                    margin: "0 0 12px 0",
                  }}
                >
                  Aria the Wanderer
                </h2>

                <p style={{ fontSize: 15.5, color: BRAND.muted, lineHeight: 1.5, margin: "0 0 18px 0" }}>
                  A sky-ranger who maps drifting trade currents between the fractured
                  isles and guards the Whispering Woods.
                </p>

                {/* Tags */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                  {["#ranger", "#hero", "#navigator"].map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontFamily: "'Space Mono', monospace",
                        fontSize: 12,
                        fontWeight: 700,
                        background: BRAND.bg,
                        border: `1.5px solid ${BRAND.ink}`,
                        borderRadius: 999,
                        padding: "4px 11px",
                        color: BRAND.ink,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* 1-Hop Verified Relations */}
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 12,
                    fontWeight: 700,
                    color: BRAND.muted,
                    marginBottom: 10,
                  }}
                >
                  OUTGOING RELATIONS (AVL ADJACENCY)
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {[
                    { rel: "lives_in", target: "Whispering Woods", badge: "P" },
                    { rel: "allied_with", target: "Archivist Veyra", badge: "C" },
                    { rel: "survived", target: "The Shattering", badge: "E" },
                  ].map((r) => (
                    <div
                      key={r.rel}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        background: "#ffffff",
                        border: `2px solid ${BRAND.ink}`,
                        borderRadius: 12,
                        padding: "9px 14px",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: BRAND.red,
                        }}
                      >
                        {r.rel} →
                      </span>
                      <span style={{ fontWeight: 700, fontSize: 14.5, color: BRAND.ink }}>
                        {r.target}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                style={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 12,
                  color: BRAND.muted,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Archivo Black', sans-serif",
                    fontSize: 22,
                    color: BRAND.ink,
                  }}
                >
                  Node Inspector
                </div>
                <div style={{ fontSize: 15, maxWidth: 280 }}>
                  Click any node in <b>{world === "aetheria" ? "Aetheria" : "The Gnome Tavern"}</b> to inspect its Canon status, tags, and 1-hop AVL relations.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {!isVertical && (
        <AnimatedCursor
          x={cursorX}
          y={cursorY}
          clickFrame={lastClick}
          currentFrame={frame}
        />
      )}
    </div>
  );
};
