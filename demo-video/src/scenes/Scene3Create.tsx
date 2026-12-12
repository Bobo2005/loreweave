import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../timeline";
import { AppNavBar, dotGridStyle, framedBoxStyle } from "../components/Brand";
import { AnimatedCursor } from "../components/Chrome";

const DEMO_NAME = "Lyra the Sky-Cartographer";
const DEMO_DESC =
  "A guild navigator who charts resonance corridors between drifting sky-isles (example draft).";

export const Scene3Create: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Milestones (sceneLocalFrame 0..900):
  // 60..210: Type entity name & description
  // 245: Click "Publish Entity via Adena ->"
  // 270: On-chain overlay appears with CreateEntity() -> DRAFT
  // 420, 470, 520: Votes arrive (+1, +1, +1 -> 3/3 quorum, 100% >= 66%)
  // 545: Flips gold -> CANON LOCKED
  // 700..720: Attempt UpdateEntity() -> BLOCKED · Canon entities are immutable
  const nameChars = Math.floor(
    interpolate(frame, [65, 165], [0, DEMO_NAME.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const descChars = Math.floor(
    interpolate(frame, [145, 225], [0, DEMO_DESC.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const published = frame >= 270;
  const votes = frame >= 520 ? 3 : frame >= 470 ? 2 : frame >= 420 ? 1 : 0;
  const isCanon = frame >= 545;
  const attemptedEdit = frame >= 705;
  const editBlocked = frame >= 720;

  const overlayEnter = spring({
    frame: Math.max(0, frame - 265),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  const camScale = interpolate(frame, [0, 260, 320, 840, 900], [1, 1, 1.04, 1.04, 1], {
    extrapolateRight: "clamp",
  });

  const cursorX = interpolate(
    frame,
    [0, 65, 235, 265, 695],
    [620, 740, 250, 250, 1280],
    { extrapolateRight: "clamp" }
  );
  const cursorY = interpolate(
    frame,
    [0, 65, 235, 265, 695],
    [290, 340, 735, 735, 580],
    { extrapolateRight: "clamp" }
  );
  const lastClick = frame >= 700 ? 700 : frame >= 245 ? 245 : undefined;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        ...dotGridStyle,
        position: "relative",
        overflow: "hidden",
        transform: `scale(${camScale})`,
        transformOrigin: "center top",
      }}
    >
      <AppNavBar active="create" compact={isVertical} />

      <div style={{ padding: isVertical ? "20px 22px" : "22px 48px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1
            style={{
              fontFamily: "'Archivo Black', sans-serif",
              fontSize: isVertical ? 40 : 48,
              color: BRAND.ink,
              margin: "0 0 6px 0",
            }}
          >
            Create lore.
          </h1>
          <div style={{ fontSize: 15.5, color: BRAND.muted }}>
            Publish new Worlds, Draft Entities, and directed Relations directly on Gno.land via Adena Wallet.
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
          {[
            { label: "Create Entity (+5 pts)", active: true },
            { label: "Create Relation (+3 pts)", active: false },
            { label: "Create World", active: false },
          ].map((t) => (
            <span
              key={t.label}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 13,
                fontWeight: 700,
                padding: "8px 16px",
                borderRadius: 999,
                border: `2.5px solid ${BRAND.ink}`,
                background: t.active ? BRAND.ink : BRAND.card,
                color: t.active ? "#ffffff" : BRAND.ink,
              }}
            >
              {t.label}
            </span>
          ))}
        </div>

        {/* Split: Create Form + Live On-Chain Consensus Overlay */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "1.15fr 0.95fr",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Left: Studio Form */}
          <div style={{ ...framedBoxStyle, padding: "24px 26px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 18,
              }}
            >
              <h2
                style={{
                  fontFamily: "'Archivo Black', sans-serif",
                  fontSize: 26,
                  color: BRAND.ink,
                  margin: 0,
                }}
              >
                Create Entity (Draft).
              </h2>
              <span
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11.5,
                  fontWeight: 700,
                  background: isCanon ? BRAND.gold : BRAND.bg,
                  color: BRAND.ink,
                  border: `2px solid ${BRAND.ink}`,
                  borderRadius: 8,
                  padding: "4px 10px",
                }}
              >
                {isCanon ? "★ CANON LOCKED" : "DRAFT UNTIL QUORUM"}
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1.3fr",
                gap: 14,
                marginBottom: 14,
              }}
            >
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>World</div>
                <div
                  style={{
                    background: "#ffffff",
                    border: `2px solid ${BRAND.ink}`,
                    borderRadius: 10,
                    padding: "10px 14px",
                    fontWeight: 600,
                    fontSize: 14.5,
                  }}
                >
                  Aetheria (quorum 3 · 66%)
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Entity Name</div>
                <div
                  style={{
                    background: "#ffffff",
                    border: `2px solid ${frame >= 60 && frame <= 170 ? BRAND.red : BRAND.ink}`,
                    borderRadius: 10,
                    padding: "10px 14px",
                    fontWeight: 700,
                    fontSize: 14.5,
                    minHeight: 42,
                  }}
                >
                  {DEMO_NAME.slice(0, nameChars)}
                  {frame >= 65 && frame < 168 && <span style={{ color: BRAND.red }}>|</span>}
                </div>
              </div>
            </div>

            {/* Entity Type pills */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Entity Type</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["character", "place", "event", "item", "concept", "faction"].map((tp) => (
                  <span
                    key={tp}
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 12,
                      fontWeight: 700,
                      padding: "5px 12px",
                      borderRadius: 999,
                      border: `2px solid ${BRAND.ink}`,
                      background: tp === "character" ? BRAND.purple : BRAND.card,
                      color: tp === "character" ? "#ffffff" : BRAND.ink,
                    }}
                  >
                    {tp}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>Description</div>
              <div
                style={{
                  background: "#ffffff",
                  border: `2px solid ${frame >= 145 && frame <= 230 ? BRAND.red : BRAND.ink}`,
                  borderRadius: 10,
                  padding: "12px 14px",
                  fontSize: 14,
                  color: BRAND.ink,
                  minHeight: 74,
                  lineHeight: 1.45,
                }}
              >
                {DEMO_DESC.slice(0, descChars)}
              </div>
            </div>

            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <span
                style={{
                  background: BRAND.red,
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 15,
                  padding: "11px 22px",
                  borderRadius: 999,
                  border: `2.5px solid ${BRAND.ink}`,
                  boxShadow: `0 0 0 3px ${BRAND.card}, 0 0 0 5px ${BRAND.ink}`,
                }}
              >
                Publish Entity via Adena →
              </span>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  padding: "10px 18px",
                  borderRadius: 999,
                  border: `2px solid ${BRAND.ink}`,
                  background: BRAND.card,
                }}
              >
                Sign on gnoweb instead
              </span>
            </div>
          </div>

          {/* Right: Live On-Chain Consensus & Anti-Rug-Pull Panel */}
          <div
            style={{
              background: "#131318",
              border: `2px solid ${editBlocked ? BRAND.red : isCanon ? BRAND.gold : "#2d2d37"}`,
              borderRadius: 20,
              padding: "22px 24px",
              color: "#f4f3ef",
              boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
              opacity: published ? overlayEnter : 0.28,
              transform: `translateY(${published ? interpolate(overlayEnter, [0, 1], [18, 0]) : 0}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
                paddingBottom: 12,
                borderBottom: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <span
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12,
                  fontWeight: 700,
                  color: BRAND.lime,
                }}
              >
                ● GNO.LAND · ON-CHAIN STATE
              </span>
              <span
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11.5,
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: 6,
                  background: isCanon ? BRAND.gold : "#2a2a34",
                  color: isCanon ? BRAND.ink : "#d5d3cd",
                }}
              >
                {isCanon ? "CANON · IMMUTABLE" : published ? "DRAFT · EDITABLE" : "WAITING TX"}
              </span>
            </div>

            {/* Step 1: CreateEntity */}
            <div
              style={{
                background: "#1c1c23",
                borderRadius: 12,
                padding: "12px 14px",
                marginBottom: 12,
                fontFamily: "'Space Mono', monospace",
                fontSize: 12.5,
              }}
            >
              <div style={{ color: "#8cf26b", marginBottom: 4 }}>
                1. CreateEntity("aetheria", "character", "Lyra…")
              </div>
              <div style={{ color: "#b6b4ad" }}>
                → id: ent_000027 · IsCanon: <b style={{ color: "#ffffff" }}>false</b> (creator can edit)
              </div>
            </div>

            {/* Step 2: Quorum Voting */}
            <div
              style={{
                background: "#1c1c23",
                borderRadius: 12,
                padding: "12px 14px",
                marginBottom: 12,
                border: isCanon ? `1.5px solid ${BRAND.gold}` : "1px solid transparent",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12.5,
                  marginBottom: 8,
                }}
              >
                <span style={{ color: "#ffffff", fontWeight: 700 }}>
                  2. Community Votes (+1 / -1 / 0)
                </span>
                <span style={{ color: isCanon ? BRAND.gold : BRAND.lime, fontWeight: 700 }}>
                  {votes} / 3 Quorum ({votes > 0 ? "100%" : "0%"} ≥ 66%)
                </span>
              </div>

              {/* Vote progress bar */}
              <div
                style={{
                  height: 10,
                  borderRadius: 999,
                  background: "#2b2b34",
                  overflow: "hidden",
                  marginBottom: 10,
                }}
              >
                <div
                  style={{
                    width: `${(votes / 3) * 100}%`,
                    height: "100%",
                    background: isCanon ? BRAND.gold : BRAND.lime,
                    borderRadius: 999,
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: 8, fontFamily: "'Space Mono', monospace", fontSize: 11.5 }}>
                {[1, 2, 3].map((v) => (
                  <span
                    key={v}
                    style={{
                      padding: "3px 9px",
                      borderRadius: 6,
                      background: votes >= v ? "rgba(140,242,107,0.18)" : "#25252e",
                      color: votes >= v ? BRAND.lime : "#6f6d67",
                      border: votes >= v ? `1px solid ${BRAND.lime}` : "1px solid transparent",
                    }}
                  >
                    voter_0{v}: +1
                  </span>
                ))}
              </div>

              {isCanon && (
                <div
                  style={{
                    marginTop: 10,
                    padding: "7px 10px",
                    borderRadius: 8,
                    background: "rgba(240,180,0,0.16)",
                    color: BRAND.gold,
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  ★ QUORUM MET → IsCanon = true (LOCKED FOREVER)
                </div>
              )}
            </div>

            {/* Step 3: Anti-Rug-Pull Check */}
            <div
              style={{
                background: editBlocked ? "rgba(214,40,40,0.18)" : "#1c1c23",
                border: editBlocked ? `1.5px solid ${BRAND.red}` : "1px solid transparent",
                borderRadius: 12,
                padding: "12px 14px",
                fontFamily: "'Space Mono', monospace",
                fontSize: 12.5,
                opacity: attemptedEdit ? 1 : 0.4,
              }}
            >
              <div style={{ color: "#ffffff", marginBottom: 4 }}>
                3. Creator calls UpdateEntity("ent_000027", …)
              </div>
              {editBlocked ? (
                <div style={{ color: "#ff6b6b", fontWeight: 700 }}>
                  ✕ REVERTED · Canon entities are immutable (anti-rug-pull lock)
                </div>
              ) : (
                <div style={{ color: "#8c8a83" }}>Awaiting lock test…</div>
              )}
            </div>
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
