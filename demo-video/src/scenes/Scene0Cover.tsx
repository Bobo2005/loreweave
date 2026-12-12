import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BRAND } from "../timeline";
import { LoreweaveLogo } from "../components/Brand";

export const Scene0Cover: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();

  // Frame 0 is already a finished thumbnail (no fade from black on frame 0!)
  // Subtle pillar highlight sweep across the 8s (240 frames) intro
  const activePillar =
    frame < 40 ? -1 : frame < 100 ? 0 : frame < 160 ? 1 : frame < 220 ? 2 : -1;

  const pillars = [
    {
      num: "1. BUILD",
      text: "6 entity types & typed relations on deterministic AVL trees.",
    },
    {
      num: "2. VOTE",
      text: "Quorum + approval ratio voting locks permanent Canon.",
    },
    {
      num: "3. COMPOSE",
      text: "Live interrealm quests & /context routes for AI agents.",
    },
  ];

  const techPills = ["AVL GRAPH", "QUORUM CANON", "INTERREALM", "GNOMCP READY"];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background:
          "radial-gradient(circle at 22% 18%, #2a1a1d 0%, #141418 52%, #0c0c0f 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "60px 36px 150px 36px" : "48px 96px 88px 96px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle architectural dot texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.06) 1.2px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Main Cover Card */}
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 960 : 1380,
          background: BRAND.card,
          borderRadius: 30,
          border: `4px solid ${BRAND.ink}`,
          boxShadow: `0 0 0 8px rgba(246,245,241,0.12), 0 36px 90px rgba(0,0,0,0.65)`,
          padding: isVertical ? "44px 36px" : "52px 62px",
          position: "relative",
          zIndex: 2,
          backgroundImage: `radial-gradient(${BRAND.dot} 1px, transparent 1px)`,
          backgroundSize: "14px 14px",
        }}
      >
        {/* Top pill notch accent */}
        <div
          style={{
            position: "absolute",
            top: -16,
            left: "50%",
            transform: "translateX(-50%)",
            width: 140,
            height: 28,
            borderRadius: 999,
            background: BRAND.card,
            border: `3px solid ${BRAND.ink}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 54,
              height: 5,
              borderRadius: 999,
              background: BRAND.ink,
              opacity: 0.25,
            }}
          />
        </div>

        {/* Header Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <LoreweaveLogo size={isVertical ? 64 : 74} />
            <div
              style={{
                fontFamily: "'Archivo Black', sans-serif",
                fontSize: isVertical ? 48 : 64,
                color: BRAND.ink,
                letterSpacing: "-0.02em",
                lineHeight: 1,
              }}
            >
              LOREWEAVE
            </div>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              background: BRAND.lime,
              border: `2.5px solid ${BRAND.ink}`,
              borderRadius: 999,
              padding: "9px 20px",
              fontFamily: "'Space Mono', monospace",
              fontSize: isVertical ? 14 : 15,
              fontWeight: 700,
              color: BRAND.ink,
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: BRAND.red,
              }}
            />
            GNO.LAND · ONYX TESTNET
          </div>
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: isVertical ? 26 : 30,
            fontWeight: 600,
            color: BRAND.muted,
            lineHeight: 1.35,
            maxWidth: 960,
            marginBottom: isVertical ? 36 : 42,
          }}
        >
          On-chain knowledge graph, quorum-locked Canon, and composable lore for
          communities, games, and AI agents on Gno.land.
        </div>

        {/* 3 Pillar Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "repeat(3, 1fr)",
            gap: 20,
            marginBottom: isVertical ? 36 : 44,
          }}
        >
          {pillars.map((p, idx) => {
            const isHi = activePillar === idx;
            const scale = isHi
              ? interpolate(frame % 60, [0, 12, 60], [1, 1.025, 1.015], {
                  extrapolateRight: "clamp",
                })
              : 1;
            return (
              <div
                key={p.num}
                style={{
                  background: isHi ? "#ffffff" : "rgba(255,255,255,0.72)",
                  border: `2.5px solid ${isHi ? BRAND.red : BRAND.ink}`,
                  borderRadius: 18,
                  padding: "22px 24px",
                  boxShadow: isHi
                    ? "0 14px 30px rgba(214,40,40,0.16)"
                    : "0 4px 12px rgba(0,0,0,0.05)",
                  transform: `scale(${scale})`,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: BRAND.red,
                    letterSpacing: "0.06em",
                    marginBottom: 8,
                  }}
                >
                  {p.num}
                </div>
                <div
                  style={{
                    fontSize: isVertical ? 19 : 18.5,
                    fontWeight: 600,
                    color: BRAND.ink,
                    lineHeight: 1.38,
                  }}
                >
                  {p.text}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Tech Pills + Walkthrough Label */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 14,
            paddingTop: 18,
            borderTop: "2px solid rgba(13,13,13,0.1)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {techPills.map((pill) => (
              <span
                key={pill}
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12.5,
                  fontWeight: 700,
                  background: BRAND.ink,
                  color: "#ffffff",
                  borderRadius: 999,
                  padding: "6px 14px",
                  letterSpacing: "0.03em",
                }}
              >
                {pill}
              </span>
            ))}
          </div>

          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 15,
              fontWeight: 700,
              color: BRAND.red,
            }}
          >
            a walkthrough of the live app →
          </span>
        </div>
      </div>
    </div>
  );
};
