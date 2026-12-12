import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, BROWSER_TABS, CaptionCardConfig } from "../timeline";
import voTimings from "../vo_timings.json";

export const BrowserFrame: React.FC<{
  url: string;
  activeTab: number;
  isVertical?: boolean;
  children: React.ReactNode;
}> = ({ url, activeTab, isVertical = false, children }) => {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#0d0d10",
        padding: isVertical ? "18px 14px 128px 14px" : "20px 26px 86px 26px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          flex: 1,
          borderRadius: 18,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          border: "1.5px solid #2a2a33",
          boxShadow: "0 28px 70px rgba(0,0,0,0.65)",
          background: BRAND.bg,
          position: "relative",
        }}
      >
        {/* Top Browser Bar */}
        <div
          style={{
            height: isVertical ? 44 : 46,
            background: "#151519",
            borderBottom: "1px solid #282832",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            gap: 12,
            flexShrink: 0,
          }}
        >
          {/* Left: Traffic lights + URL */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <div style={{ display: "flex", gap: 7 }}>
              <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#ff5f56" }} />
              <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#ffbd2e" }} />
              <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#27c93f" }} />
            </div>
            <div
              style={{
                background: "#202027",
                border: "1px solid #30303b",
                borderRadius: 8,
                padding: "4px 12px",
                fontFamily: "'Space Mono', monospace",
                fontSize: isVertical ? 11 : 12,
                color: "#c8c6c0",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {url}
            </div>
          </div>

          {/* Right: 6-step Progress Bar (desktop) or current pill (vertical) */}
          {!isVertical ? (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {BROWSER_TABS.map((tab, idx) => {
                const isAct = idx === activeTab;
                const isDone = idx < activeTab;
                return (
                  <div
                    key={tab}
                    style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 10.5,
                      fontWeight: 700,
                      padding: "4px 10px",
                      borderRadius: 999,
                      background: isAct ? BRAND.red : isDone ? "#25252e" : "transparent",
                      color: isAct ? "#ffffff" : isDone ? "#b5b3ac" : "#76746e",
                      border: isAct
                        ? `1px solid ${BRAND.red}`
                        : "1px solid rgba(255,255,255,0.08)",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {tab}
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 11,
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: 999,
                background: BRAND.red,
                color: "#ffffff",
                flexShrink: 0,
              }}
            >
              {activeTab >= 0 && activeTab < BROWSER_TABS.length
                ? BROWSER_TABS[activeTab]
                : "LOREWEAVE"}
            </div>
          )}
        </div>

        {/* Viewport content */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export const CaptionCard: React.FC<{
  config: CaptionCardConfig;
  sceneLocalFrame: number;
  isVertical?: boolean;
}> = ({ config, sceneLocalFrame, isVertical = false }) => {
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, sceneLocalFrame - 10),
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  const translateY = interpolate(enter, [0, 1], [24, 0]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: isVertical ? 142 : 102,
        left: isVertical ? 28 : config.side === "left" ? 48 : "auto",
        right: isVertical ? 28 : config.side === "right" ? 48 : "auto",
        width: isVertical ? "auto" : 430,
        background: "rgba(17, 17, 21, 0.94)",
        border: "1.5px solid rgba(255,255,255,0.14)",
        borderRadius: 16,
        padding: isVertical ? "16px 20px" : "16px 22px",
        boxShadow: "0 18px 42px rgba(0,0,0,0.48)",
        opacity: enter,
        transform: `translateY(${translateY}px)`,
        zIndex: 40,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 7 }}>
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 11,
            fontWeight: 700,
            background: BRAND.red,
            color: "#ffffff",
            borderRadius: 6,
            padding: "2px 7px",
          }}
        >
          {config.step}
        </span>
        <span
          style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 11,
            fontWeight: 700,
            color: BRAND.lime,
            letterSpacing: "0.06em",
          }}
        >
          {config.label}
        </span>
      </div>
      <div
        style={{
          fontFamily: "'Archivo Black', sans-serif",
          fontSize: isVertical ? 21 : 20,
          color: "#ffffff",
          lineHeight: 1.15,
          marginBottom: 5,
        }}
      >
        {config.headline}
      </div>
      <div
        style={{
          fontSize: isVertical ? 14.5 : 13.5,
          color: "#c4c2bc",
          lineHeight: 1.38,
        }}
      >
        {config.support}
      </div>
    </div>
  );
};

interface WordEntry {
  word: string;
  startFrame: number;
  endFrame: number;
}

interface VoSegment {
  id: string;
  src: string;
  startFrame: number;
  durationSec: number;
  words: WordEntry[];
}

export const SubtitleBar: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const segments = voTimings as VoSegment[];

  // Find active segment & active word
  let activeSeg: VoSegment | null = null;
  for (const seg of segments) {
    if (seg.words.length === 0) continue;
    const first = seg.words[0].startFrame;
    const last = seg.words[seg.words.length - 1].endFrame + 18;
    if (frame >= first - 4 && frame <= last) {
      activeSeg = seg;
      break;
    }
  }

  if (!activeSeg) return null;

  // Group words into crisp 10-word lines (7 words on vertical)
  const chunkSize = isVertical ? 7 : 12;
  let activeIdx = activeSeg.words.findIndex(
    (w) => frame >= w.startFrame && frame <= w.endFrame + 4
  );
  if (activeIdx === -1) {
    // fallback to last spoken word
    for (let i = activeSeg.words.length - 1; i >= 0; i--) {
      if (frame >= activeSeg.words[i].startFrame) {
        activeIdx = i;
        break;
      }
    }
  }
  if (activeIdx < 0) activeIdx = 0;

  const chunkIdx = Math.floor(activeIdx / chunkSize);
  const chunkWords = activeSeg.words.slice(
    chunkIdx * chunkSize,
    (chunkIdx + 1) * chunkSize
  );

  // Format clean display text for spoken URL / punctuation edge cases
  const formatWord = (w: string, next?: string, prev?: string): string | null => {
    if (w === "." && next?.toLowerCase() === "land") return null;
    if (w.toLowerCase() === "land" && prev === ".") return "Gno.land";
    if (w === "Gno" && next === ".") return null;
    if (w === "bobo2005" && next === "dot") return "bobo2005.github.io/loreweave";
    if (
      (w === "dot" || w === "github" || w === "io" || w === "slash" || w === "loreweave") &&
      activeSeg?.id === "outro" &&
      prev &&
      ["bobo2005", "dot", "github", "io", "slash"].includes(prev)
    ) {
      return null;
    }
    return w;
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: isVertical ? 32 : 20,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        padding: isVertical ? "0 24px" : "0 80px",
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "rgba(10, 10, 14, 0.88)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 12,
          padding: isVertical ? "12px 18px" : "10px 22px",
          fontSize: isVertical ? 22 : 19,
          fontWeight: 600,
          lineHeight: 1.35,
          textAlign: "center",
          maxWidth: isVertical ? 960 : 1280,
          boxShadow: "0 10px 28px rgba(0,0,0,0.5)",
        }}
      >
        {chunkWords.map((w, i) => {
          const globalIdx = chunkIdx * chunkSize + i;
          const prevW = globalIdx > 0 ? activeSeg!.words[globalIdx - 1].word : undefined;
          const nextW =
            globalIdx < activeSeg!.words.length - 1
              ? activeSeg!.words[globalIdx + 1].word
              : undefined;
          const label = formatWord(w.word, nextW, prevW);
          if (!label) return null;
          const isCurrent = globalIdx === activeIdx;
          const isPast = globalIdx < activeIdx;
          return (
            <span
              key={`${w.startFrame}-${i}`}
              style={{
                color: isCurrent ? "#ffffff" : isPast ? "#d5d3cd" : "#7e7c76",
                fontWeight: isCurrent ? 800 : 600,
                marginRight: 6,
              }}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const AnimatedCursor: React.FC<{
  x: number;
  y: number;
  clickFrame?: number;
  currentFrame: number;
  visible?: boolean;
}> = ({ x, y, clickFrame, currentFrame, visible = true }) => {
  if (!visible) return null;
  const sinceClick = clickFrame !== undefined ? currentFrame - clickFrame : -1;
  const showRing = sinceClick >= 0 && sinceClick <= 18;
  const ringScale = showRing ? interpolate(sinceClick, [0, 18], [0.3, 2.3]) : 0;
  const ringOpacity = showRing ? interpolate(sinceClick, [0, 18], [0.85, 0]) : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      {showRing && (
        <div
          style={{
            position: "absolute",
            left: -18,
            top: -18,
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: `3px solid ${BRAND.red}`,
            background: "rgba(214,40,40,0.16)",
            transform: `scale(${ringScale})`,
            opacity: ringOpacity,
          }}
        />
      )}
      <svg width="26" height="30" viewBox="0 0 24 28" fill="none">
        <path
          d="M2 2L2 22L7.5 16.8L11.8 25.5L15 24L10.8 15.5L18.5 15.5L2 2Z"
          fill="#ffffff"
          stroke="#0d0d0d"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
