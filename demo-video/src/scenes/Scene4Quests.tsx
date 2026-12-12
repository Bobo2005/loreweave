import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../timeline";
import { AppNavBar, dotGridStyle, framedBoxStyle } from "../components/Brand";
import { AnimatedCursor } from "../components/Chrome";

const QUEST_TITLE = "Defend the Whispering Woods";

export const Scene4Quests: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Milestones (sceneLocalFrame 0..900):
  // 0..185: Form has DRAFT hero "Kaelen the Hollow (DRAFT)"
  // 185: Click Post Quest via Adena ->
  // 215: REVERT · loreweave.IsCanon(hero) == false
  // 415: Switch Hero to "Aria the Wanderer (CANON)"
  // 470: Select Destination "Whispering Woods (CANON)"
  // 505..580: Type Quest Title "Defend the Whispering Woods"
  // 605: Click Post Quest via Adena ->
  // 640: PASSED · IsCanon(hero) && IsCanon(place) == true -> Quest slides into Active Quests!
  const rejected = frame >= 215 && frame < 415;
  const switchedHero = frame >= 415;
  const switchedPlace = frame >= 470;
  const questPassed = frame >= 640;

  const titleChars = Math.floor(
    interpolate(frame, [505, 585], [0, QUEST_TITLE.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const newQuestAnim = spring({
    frame: Math.max(0, frame - 640),
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  const camScale = interpolate(frame, [0, 170, 230, 620, 680, 860, 900], [1, 1, 1.045, 1.045, 1.03, 1.03, 1], {
    extrapolateRight: "clamp",
  });

  const cursorX = interpolate(
    frame,
    [0, 175, 220, 405, 465, 595, 650],
    [1200, 1280, 1280, 1340, 1340, 1280, 560],
    { extrapolateRight: "clamp" }
  );
  const cursorY = interpolate(
    frame,
    [0, 175, 220, 405, 465, 595, 650],
    [450, 745, 745, 560, 635, 745, 420],
    { extrapolateRight: "clamp" }
  );
  const lastClick =
    frame >= 605
      ? 605
      : frame >= 470
      ? 470
      : frame >= 415
      ? 415
      : frame >= 185
      ? 185
      : undefined;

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
      <AppNavBar active="quests" compact={isVertical} />

      <div style={{ padding: isVertical ? "20px 22px" : "22px 48px" }}>
        <div style={{ marginBottom: 16 }}>
          <h1
            style={{
              fontFamily: "'Archivo Black', sans-serif",
              fontSize: isVertical ? 38 : 48,
              color: BRAND.ink,
              margin: "0 0 6px 0",
            }}
          >
            Canon-gated quests.
          </h1>
          <div style={{ fontSize: 15.5, color: BRAND.muted }}>
            Live interrealm composability:{" "}
            <code
              style={{
                fontFamily: "'Space Mono', monospace",
                background: BRAND.card,
                padding: "2px 7px",
                borderRadius: 6,
                border: `1px solid ${BRAND.ink}`,
                color: BRAND.ink,
                fontWeight: 700,
              }}
            >
              r/nym-loreweave001/loreweave_quests
            </code>{" "}
            enforces{" "}
            <code
              style={{
                fontFamily: "'Space Mono', monospace",
                background: BRAND.gold,
                padding: "2px 7px",
                borderRadius: 6,
                border: `1px solid ${BRAND.ink}`,
                color: BRAND.ink,
                fontWeight: 700,
              }}
            >
              loreweave.IsCanon(...)
            </code>{" "}
            on-chain.
          </div>
        </div>

        {/* Main 2-column Quest Layout */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "1.1fr 0.95fr",
            gap: 24,
            alignItems: "start",
          }}
        >
          {/* Left: Active Quests + Interrealm Call Monitor */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Dark Interrealm Call Monitor */}
            <div
              style={{
                background: "#121217",
                border: `2px solid ${
                  rejected ? BRAND.red : questPassed ? BRAND.lime : "#2f2f39"
                }`,
                borderRadius: 18,
                padding: "18px 22px",
                color: "#f4f3ef",
                boxShadow: "0 18px 40px rgba(0,0,0,0.4)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#c8c6c0",
                  }}
                >
                  INTERREALM CALL · r/nym-loreweave001/loreweave_quests
                </span>
                <span
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 11.5,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 6,
                    background: rejected
                      ? BRAND.red
                      : questPassed
                      ? BRAND.lime
                      : "#262630",
                    color: rejected
                      ? "#ffffff"
                      : questPassed
                      ? BRAND.ink
                      : "#c8c6c0",
                  }}
                >
                  {rejected ? "REVERTED" : questPassed ? "PASSED · LIVE" : "READY"}
                </span>
              </div>

              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                <div style={{ color: "#9c9aa0" }}>
                  import "gno.land/r/nym-loreweave001/loreweave"
                </div>
                {rejected ? (
                  <div style={{ color: "#ff6b6b", fontWeight: 700, marginTop: 6 }}>
                    ✕ REVERT · loreweave.IsCanon("ent_000004") == false
                    <div style={{ fontWeight: 400, fontSize: 12, color: "#fca5a5" }}>
                      Kaelen the Hollow is still a DRAFT — quest creation rejected on-chain.
                    </div>
                  </div>
                ) : questPassed ? (
                  <div style={{ color: BRAND.lime, fontWeight: 700, marginTop: 6 }}>
                    ✓ PASSED · IsCanon("ent_000001") && IsCanon("ent_000005") == true
                    <div style={{ fontWeight: 400, fontSize: 12, color: "#d5f9c7" }}>
                      Both hero & destination verified as locked Canon. Quest minted on-chain.
                    </div>
                  </div>
                ) : (
                  <div style={{ color: "#e6e4de", marginTop: 6 }}>
                    → Checking hero & destination against live Loreweave Canon…
                  </div>
                )}
              </div>
            </div>

            {/* Active Quests List */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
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
                  Active Quests.
                </h2>
                <span
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 12,
                    color: BRAND.muted,
                  }}
                >
                  {questPassed ? "2 live quests on Onyx" : "1 live quest on Onyx"}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {questPassed && (
                  <div
                    style={{
                      background: "#ffffff",
                      border: `3px solid ${BRAND.gold}`,
                      borderRadius: 16,
                      padding: "16px 20px",
                      boxShadow: "0 12px 28px rgba(240,180,0,0.22)",
                      opacity: newQuestAnim,
                      transform: `translateY(${interpolate(newQuestAnim, [0, 1], [-16, 0])}px)`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 6,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Archivo Black', sans-serif",
                          fontSize: 20,
                          color: BRAND.ink,
                        }}
                      >
                        Defend the Whispering Woods
                      </span>
                      <span
                        style={{
                          fontFamily: "'Space Mono', monospace",
                          fontSize: 11,
                          fontWeight: 700,
                          background: BRAND.lime,
                          color: BRAND.ink,
                          border: `1.5px solid ${BRAND.ink}`,
                          borderRadius: 6,
                          padding: "2px 8px",
                        }}
                      >
                        NEW · CANON VERIFIED
                      </span>
                    </div>
                    <div
                      style={{
                        fontFamily: "'Space Mono', monospace",
                        fontSize: 12.5,
                        color: BRAND.muted,
                      }}
                    >
                      Hero: <b style={{ color: BRAND.purple }}>Aria the Wanderer</b> · Place:{" "}
                      <b style={{ color: "#15803d" }}>Whispering Woods</b>
                    </div>
                  </div>
                )}

                <div
                  style={{
                    background: BRAND.card,
                    border: `2.5px solid ${BRAND.ink}`,
                    borderRadius: 16,
                    padding: "16px 20px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Archivo Black', sans-serif",
                        fontSize: 18,
                        color: BRAND.ink,
                      }}
                    >
                      Restore the Crystal Loom
                    </span>
                    <span
                      style={{
                        fontFamily: "'Space Mono', monospace",
                        fontSize: 11,
                        fontWeight: 700,
                        background: BRAND.gold,
                        color: BRAND.ink,
                        border: `1.5px solid ${BRAND.ink}`,
                        borderRadius: 6,
                        padding: "2px 8px",
                      }}
                    >
                      CANON ONLY
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 12.5,
                      color: BRAND.muted,
                    }}
                  >
                    Hero: <b>Archivist Veyra</b> · Place: <b>Citadel of Glass</b>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Post Quest Form */}
          <div style={{ ...framedBoxStyle, padding: "22px 24px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <h2
                style={{
                  fontFamily: "'Archivo Black', sans-serif",
                  fontSize: 25,
                  color: BRAND.ink,
                  margin: 0,
                }}
              >
                Post Quest.
              </h2>
              <span
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11.5,
                  fontWeight: 700,
                  background: BRAND.gold,
                  color: BRAND.ink,
                  border: `2px solid ${BRAND.ink}`,
                  borderRadius: 8,
                  padding: "3px 9px",
                }}
              >
                CANON ONLY
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>World</div>
                <div
                  style={{
                    background: "#ffffff",
                    border: `2px solid ${BRAND.ink}`,
                    borderRadius: 10,
                    padding: "9px 13px",
                    fontWeight: 600,
                    fontSize: 14,
                  }}
                >
                  Aetheria
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>Quest Title</div>
                <div
                  style={{
                    background: "#ffffff",
                    border: `2px solid ${frame >= 505 && frame <= 590 ? BRAND.red : BRAND.ink}`,
                    borderRadius: 10,
                    padding: "9px 13px",
                    fontWeight: 700,
                    fontSize: 14,
                    minHeight: 40,
                  }}
                >
                  {switchedHero
                    ? QUEST_TITLE.slice(0, titleChars)
                    : "Unbind the Anchor Stones"}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
                  Hero (Character)
                </div>
                <div
                  style={{
                    background: "#ffffff",
                    border: `2.5px solid ${
                      rejected ? BRAND.red : switchedHero ? BRAND.gold : BRAND.ink
                    }`,
                    borderRadius: 10,
                    padding: "9px 13px",
                    fontWeight: 700,
                    fontSize: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{switchedHero ? "Aria the Wanderer" : "Kaelen the Hollow"}</span>
                  <span
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 11,
                      padding: "2px 7px",
                      borderRadius: 6,
                      background: switchedHero ? BRAND.gold : "#fee2e2",
                      color: switchedHero ? BRAND.ink : BRAND.red,
                    }}
                  >
                    {switchedHero ? "★ CANON" : "DRAFT"}
                  </span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
                  Destination (Place)
                </div>
                <div
                  style={{
                    background: "#ffffff",
                    border: `2.5px solid ${switchedPlace ? BRAND.gold : BRAND.ink}`,
                    borderRadius: 10,
                    padding: "9px 13px",
                    fontWeight: 700,
                    fontSize: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{switchedPlace ? "Whispering Woods" : "The Sundered Spire"}</span>
                  <span
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 11,
                      padding: "2px 7px",
                      borderRadius: 6,
                      background: BRAND.gold,
                      color: BRAND.ink,
                    }}
                  >
                    ★ CANON
                  </span>
                </div>
              </div>

              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12,
                  padding: "9px 12px",
                  borderRadius: 10,
                  background: rejected
                    ? "#fee2e2"
                    : questPassed
                    ? "#dcfce7"
                    : BRAND.bg,
                  color: rejected ? BRAND.red : questPassed ? "#166534" : BRAND.muted,
                  fontWeight: 700,
                }}
              >
                {rejected
                  ? "Blocked: Hero is not Canon on Loreweave."
                  : questPassed
                  ? "Verified: Hero & Destination locked in Canon."
                  : "Select a Canon Character and Canon Place from the same world."}
              </div>

              <div style={{ marginTop: 4 }}>
                <span
                  style={{
                    display: "inline-block",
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
                  Post Quest via Adena →
                </span>
              </div>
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
