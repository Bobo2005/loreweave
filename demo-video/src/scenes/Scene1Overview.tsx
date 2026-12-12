import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../timeline";
import { AppNavBar, dotGridStyle, framedBoxStyle } from "../components/Brand";

export const Scene1Overview: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle camera push-in on hero + stats, then settle
  const camScale = interpolate(frame, [0, 320, 480, 540], [1, 1.045, 1.045, 1.0], {
    extrapolateRight: "clamp",
  });
  const camY = interpolate(frame, [0, 260, 460, 540], [0, -18, -32, 0], {
    extrapolateRight: "clamp",
  });

  // Animated stat counters
  const countProgress = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 20, stiffness: 80 },
  });

  const stats = [
    { label: "WORLDS", value: Math.round(2 * countProgress) },
    { label: "ENTITIES", value: Math.round(26 * countProgress) },
    { label: "RELATIONS", value: Math.round(42 * countProgress) },
    { label: "LOCKED CANON", value: Math.round(16 * countProgress), note: "example" },
  ];

  const views = [
    { num: "01", title: "The constellation", desc: "Interactive force-directed graph with live Canon rings and node inspector." },
    { num: "02", title: "The codex", desc: "Browse and filter every character, place, event, item, concept, and faction." },
    { num: "03", title: "Timeline", desc: "Follow chronological event entities across worlds." },
    { num: "04", title: "Quest board", desc: "Canon-gated RPG quests proving live interrealm composability." },
  ];

  // Subtle floating pulse on hero nodes
  const floatY = Math.sin(frame / 18) * 3;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        ...dotGridStyle,
        overflow: "hidden",
        transform: `scale(${camScale}) translateY(${camY}px)`,
        transformOrigin: "center top",
      }}
    >
      <AppNavBar active="index" compact={isVertical} />

      <div style={{ padding: isVertical ? "28px 24px" : "26px 56px" }}>
        {/* Hero Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "1.12fr 0.88fr",
            gap: isVertical ? 26 : 44,
            alignItems: "center",
            marginBottom: isVertical ? 28 : 30,
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: "'Archivo Black', sans-serif",
                fontSize: isVertical ? 54 : 68,
                lineHeight: 0.99,
                letterSpacing: "-0.025em",
                color: BRAND.ink,
                margin: "0 0 18px 0",
              }}
            >
              Write the lore.
              <br />
              Vote it into Canon.
            </h1>
            <p
              style={{
                fontSize: isVertical ? 19 : 18.5,
                color: BRAND.muted,
                lineHeight: 1.5,
                margin: "0 0 24px 0",
                maxWidth: 620,
              }}
            >
              Loreweave is a permanent, collaborative knowledge graph on Gno.land.
              Communities create worlds, link characters, places and factions, and
              vote entities into immutable Canon. Checked by quorum, not guessed.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 14 }}>
              <span
                style={{
                  background: BRAND.red,
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 16,
                  padding: "12px 24px",
                  borderRadius: 999,
                  border: `2.5px solid ${BRAND.ink}`,
                  boxShadow: `0 0 0 4px ${BRAND.bg}, 0 0 0 6px ${BRAND.ink}`,
                }}
              >
                Explore the graph →
              </span>
              <span style={{ fontWeight: 700, fontSize: 16, color: BRAND.ink }}>
                See how Canon works
              </span>
            </div>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 13,
                color: BRAND.muted,
              }}
            >
              6 entity types. Directed relations. Built on Gno.land (Onyx Testnet).
            </div>
          </div>

          {/* Framed Constellation Art (matches viewer/index.html) */}
          <div
            style={{
              ...framedBoxStyle,
              height: isVertical ? 330 : 390,
              position: "relative",
              backgroundImage: `radial-gradient(${BRAND.dot} 1px, transparent 1px)`,
              backgroundSize: "10px 10px",
              overflow: "hidden",
            }}
          >
            <span
              style={{
                position: "absolute",
                left: "7%",
                top: "14%",
                fontFamily: "'Space Mono', monospace",
                fontWeight: 700,
                fontSize: 13,
                background: BRAND.lime,
                color: BRAND.ink,
                border: `2px solid ${BRAND.ink}`,
                padding: "4px 10px",
                borderRadius: 8,
                transform: "rotate(-4deg)",
                zIndex: 2,
              }}
            >
              LORE, NOT RUMOUR.
            </span>
            <span
              style={{
                position: "absolute",
                right: "7%",
                top: "44%",
                fontFamily: "'Space Mono', monospace",
                fontWeight: 700,
                fontSize: 12,
                background: BRAND.gold,
                color: BRAND.ink,
                border: `2px solid ${BRAND.ink}`,
                padding: "4px 10px",
                borderRadius: 8,
                transform: "rotate(3deg)",
                zIndex: 2,
              }}
            >
              NODE × EDGE × CANON
            </span>

            <svg
              viewBox="0 0 400 360"
              style={{ width: "100%", height: "100%", transform: `translateY(${floatY}px)` }}
            >
              <g stroke="#0d0d0d" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.85">
                <path d="M110 100 L200 175 L305 125" />
                <path d="M200 175 L145 270 L275 285" />
                <path d="M200 175 L315 235" />
              </g>
              <g stroke="#0d0d0d" strokeWidth="4">
                <circle cx="110" cy="100" r="28" fill="#8cf26b" />
                <circle cx="305" cy="125" r="32" fill="#5b3fe0" />
                <circle cx="200" cy="175" r="38" fill="#f0b400" />
                <circle cx="145" cy="270" r="26" fill="#ff7a2f" />
                <circle cx="275" cy="285" r="28" fill="#f6f5f1" />
                <circle cx="315" cy="235" r="21" fill="#d62828" />
              </g>
              <g
                fontFamily="Archivo Black, sans-serif"
                fontSize="21"
                textAnchor="middle"
                fill="#0d0d0d"
              >
                <text x="110" y="108">P</text>
                <text x="305" y="133" fill="#ffffff">C</text>
                <text x="200" y="184" fontSize="27">★</text>
                <text x="145" y="278">E</text>
                <text x="275" y="293">F</text>
              </g>
            </svg>
          </div>
        </div>

        {/* Live Stats Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "repeat(2, 1fr)" : "repeat(4, 1fr)",
            gap: 16,
            marginBottom: 24,
          }}
        >
          {stats.map((s) => (
            <div
              key={s.label}
              style={{
                background: BRAND.card,
                border: `2.5px solid ${BRAND.ink}`,
                borderRadius: 16,
                padding: "16px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <span
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12,
                  fontWeight: 700,
                  color: BRAND.muted,
                }}
              >
                {s.label}
              </span>
              <span
                style={{
                  fontFamily: "'Archivo Black', sans-serif",
                  fontSize: 38,
                  color: BRAND.ink,
                  lineHeight: 1.05,
                }}
              >
                {s.value}
              </span>
            </div>
          ))}
        </div>

        {/* Explore Loreweave Cards Row */}
        {!isVertical && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {views.map((v) => (
              <div
                key={v.num}
                style={{
                  background: BRAND.card,
                  border: `2px solid ${BRAND.ink}`,
                  borderRadius: 16,
                  padding: "14px 16px",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: BRAND.red,
                    marginBottom: 4,
                  }}
                >
                  {v.num}
                </div>
                <div
                  style={{
                    fontFamily: "'Archivo Black', sans-serif",
                    fontSize: 17,
                    color: BRAND.ink,
                    marginBottom: 4,
                  }}
                >
                  {v.title}
                </div>
                <div style={{ fontSize: 12.5, color: BRAND.muted, lineHeight: 1.35 }}>
                  {v.desc}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
