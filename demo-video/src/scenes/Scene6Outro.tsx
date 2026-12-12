import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../timeline";
import { LoreweaveLogo } from "../components/Brand";

export const Scene6Outro: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const steps = [
    "Open bobo2005.github.io/loreweave/index.html",
    "Explore Aetheria & The Gnome Tavern in the Graph",
    "Publish a Draft entity in Create Studio via Adena",
    "Test IsCanon() enforcement on the Quest Board",
    "Inspect /json & /context directly on Onyx Testnet",
  ];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background:
          "radial-gradient(circle at 50% 35%, #262023 0%, #121216 65%, #0a0a0d 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: isVertical ? "60px 30px 150px 30px" : "40px 80px 90px 80px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle background dot pattern */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.06) 1.2px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Frosted Modal Card (matching reference outro cadence) */}
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 960 : 1340,
          background: BRAND.card,
          borderRadius: 28,
          border: `4px solid ${BRAND.ink}`,
          boxShadow: `0 0 0 8px rgba(246,245,241,0.12), 0 36px 90px rgba(0,0,0,0.68)`,
          padding: isVertical ? "40px 34px" : "46px 56px",
          position: "relative",
          zIndex: 2,
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.95, 1])})`,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 16,
            flexWrap: "wrap",
            marginBottom: 30,
          }}
        >
          <div
            style={{
              fontFamily: "'Archivo Black', sans-serif",
              fontSize: isVertical ? 40 : 48,
              color: BRAND.ink,
              letterSpacing: "-0.02em",
            }}
          >
            TEST IT YOURSELF
          </div>
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 15,
              fontWeight: 700,
              color: BRAND.red,
            }}
          >
            no wallet needed to explore
          </span>
        </div>

        {/* Two-column Body */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "1.15fr 1fr",
            gap: isVertical ? 28 : 42,
            marginBottom: 34,
          }}
        >
          {/* Left: 5 Numbered Steps */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {steps.map((step, idx) => (
              <div
                key={step}
                style={{ display: "flex", alignItems: "center", gap: 14 }}
              >
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: BRAND.red,
                    color: "#ffffff",
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 14,
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </span>
                <span
                  style={{
                    fontSize: isVertical ? 18 : 17.5,
                    fontWeight: 600,
                    color: BRAND.ink,
                  }}
                >
                  {step}
                </span>
              </div>
            ))}
          </div>

          {/* Right: Live App & Gno.land Paths */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                background: "#ffffff",
                border: `2.5px solid ${BRAND.ink}`,
                borderRadius: 16,
                padding: "18px 20px",
              }}
            >
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: BRAND.muted,
                  marginBottom: 6,
                }}
              >
                LIVE APP & EXPLORER
              </div>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 15,
                  fontWeight: 700,
                  color: BRAND.red,
                  marginBottom: 4,
                }}
              >
                bobo2005.github.io/loreweave/index.html
              </div>
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 13,
                  color: BRAND.muted,
                }}
              >
                onyx.testnets.gno.land/r/nym-loreweave001/loreweave
              </div>
            </div>

            <div
              style={{
                background: "#131318",
                border: `2px solid ${BRAND.ink}`,
                borderRadius: 16,
                padding: "18px 20px",
                fontFamily: "'Space Mono', monospace",
                fontSize: 13,
                color: "#e6e4de",
                lineHeight: 1.65,
              }}
            >
              <div style={{ color: BRAND.lime, fontSize: 11.5, fontWeight: 700, marginBottom: 6 }}>
                IMPORT IN ANY GNO REALM
              </div>
              <div>import "gno.land/r/nym-loreweave001/loreweave"</div>
              <div>import "gno.land/p/nym-loreweave001/loreweave"</div>
              <div style={{ color: BRAND.gold, marginTop: 4 }}>
                if !loreweave.IsCanon(entityID) {"{ panic(\"draft\") }"}
              </div>
            </div>
          </div>
        </div>

        {/* Footer: Brand + 3 Words + CTA Button */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
            paddingTop: 22,
            borderTop: "2px solid rgba(13,13,13,0.12)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <LoreweaveLogo size={42} />
            <span
              style={{
                fontFamily: "'Archivo Black', sans-serif",
                fontSize: 26,
                color: BRAND.ink,
              }}
            >
              Loreweave
            </span>
            <span
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: BRAND.muted,
                marginLeft: 4,
              }}
            >
              — Write. Vote. Lock.
            </span>
          </div>

          <div
            style={{
              background: BRAND.red,
              color: "#ffffff",
              fontFamily: "'Space Mono', monospace",
              fontSize: isVertical ? 14 : 15,
              fontWeight: 700,
              padding: "13px 26px",
              borderRadius: 999,
              border: `2.5px solid ${BRAND.ink}`,
              boxShadow: `0 0 0 4px ${BRAND.card}, 0 0 0 6px ${BRAND.ink}`,
            }}
          >
            Launch app → bobo2005.github.io/loreweave
          </div>
        </div>
      </div>
    </div>
  );
};
