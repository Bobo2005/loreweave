import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND } from "../timeline";
import { AppNavBar, dotGridStyle, framedBoxStyle } from "../components/Brand";

const EXAMPLE_LEADERS = [
  { rank: 1, addr: "g1weaver...01 (example)", entities: 12, relations: 18, canon: 8, votes: 14, score: 248 },
  { rank: 2, addr: "g1archivist...02 (example)", entities: 8, relations: 14, canon: 5, votes: 11, score: 168 },
  { rank: 3, addr: "g1ranger...03 (example)", entities: 6, relations: 10, canon: 3, votes: 9, score: 114 },
];

export const Scene5Leaderboard: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // First 420 frames (14s): Proof-of-Lore Leaderboard (leaderboard.html)
  // Next 420 frames (14s): Four pillars + Live on Onyx Testnet /context AI payload (how-it-works.html)
  const isHowItWorks = frame >= 420;
  const subFrame = isHowItWorks ? frame - 420 : frame;

  const contextEnter = spring({
    frame: Math.max(0, subFrame - 105),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  if (!isHowItWorks) {
    return (
      <div style={{ width: "100%", height: "100%", ...dotGridStyle, overflow: "hidden" }}>
        <AppNavBar active="leaderboard" compact={isVertical} />

        <div style={{ padding: isVertical ? "22px 22px" : "24px 52px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              flexWrap: "wrap",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <h1
              style={{
                fontFamily: "'Archivo Black', sans-serif",
                fontSize: isVertical ? 40 : 50,
                color: BRAND.ink,
                margin: 0,
              }}
            >
              Proof-of-Lore.
            </h1>
            <span
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 13,
                color: BRAND.muted,
              }}
            >
              Example rankings · On-chain contributor scores
            </span>
          </div>

          {/* Leaderboard Table */}
          <div
            style={{
              ...framedBoxStyle,
              padding: "6px 0",
              marginBottom: 24,
              overflow: "hidden",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: isVertical ? 14 : 16 }}>
              <thead>
                <tr
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 12.5,
                    textAlign: "left",
                    borderBottom: `2.5px solid ${BRAND.ink}`,
                    background: BRAND.bg,
                  }}
                >
                  <th style={{ padding: "14px 20px" }}>#</th>
                  <th style={{ padding: "14px 16px" }}>Address</th>
                  <th style={{ padding: "14px 14px" }}>Entities</th>
                  {!isVertical && <th style={{ padding: "14px 14px" }}>Relations</th>}
                  <th style={{ padding: "14px 14px" }}>Canon</th>
                  {!isVertical && <th style={{ padding: "14px 14px" }}>Votes</th>}
                  <th style={{ padding: "14px 20px", textAlign: "right" }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {EXAMPLE_LEADERS.map((row, idx) => {
                  const rowAnim = spring({
                    frame: Math.max(0, subFrame - idx * 14),
                    fps,
                    config: { damping: 18, stiffness: 150 },
                  });
                  return (
                    <tr
                      key={row.rank}
                      style={{
                        borderBottom: "1px solid rgba(13,13,13,0.1)",
                        opacity: rowAnim,
                        transform: `translateY(${interpolate(rowAnim, [0, 1], [12, 0])}px)`,
                      }}
                    >
                      <td style={{ padding: "16px 20px", fontFamily: "'Archivo Black', sans-serif" }}>
                        {row.rank}
                      </td>
                      <td style={{ padding: "16px 16px", fontFamily: "'Space Mono', monospace", fontWeight: 700 }}>
                        {row.addr}
                      </td>
                      <td style={{ padding: "16px 14px", fontWeight: 600 }}>{row.entities}</td>
                      {!isVertical && <td style={{ padding: "16px 14px", fontWeight: 600 }}>{row.relations}</td>}
                      <td style={{ padding: "16px 14px", fontWeight: 800, color: "#b45309" }}>
                        ★ {row.canon}
                      </td>
                      {!isVertical && <td style={{ padding: "16px 14px", fontWeight: 600 }}>{row.votes}</td>}
                      <td
                        style={{
                          padding: "16px 20px",
                          textAlign: "right",
                          fontFamily: "'Archivo Black', sans-serif",
                          fontSize: 22,
                          color: BRAND.red,
                        }}
                      >
                        {row.score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 4 Scoring Cards (exact copy from leaderboard.html) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isVertical ? "repeat(2, 1fr)" : "repeat(4, 1fr)",
              gap: 18,
            }}
          >
            {[
              { pts: "+5", title: "Entity created", desc: "Publish a character, place, event, item, concept, or faction." },
              { pts: "+3", title: "Relation linked", desc: "Connect two entities with a typed directed edge." },
              { pts: "+15", title: "Canon hit", desc: "Earned when your entity or relation locks into official Canon." },
              { pts: "+1", title: "Vote cast", desc: "Awarded on your first vote per target without vote-farming." },
            ].map((c, idx) => {
              const highlight = subFrame >= 65 + idx * 42 && subFrame < 115 + idx * 42;
              return (
                <div
                  key={c.pts}
                  style={{
                    background: highlight ? "#ffffff" : BRAND.card,
                    border: `2.5px solid ${highlight ? BRAND.red : BRAND.ink}`,
                    borderRadius: 18,
                    padding: "18px 20px",
                    boxShadow: highlight ? "0 12px 26px rgba(214,40,40,0.16)" : "none",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Archivo Black', sans-serif",
                      fontSize: 32,
                      color: BRAND.red,
                      marginBottom: 6,
                    }}
                  >
                    {c.pts}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Archivo Black', sans-serif",
                      fontSize: 18,
                      color: BRAND.ink,
                      marginBottom: 6,
                    }}
                  >
                    {c.title}
                  </div>
                  <div style={{ fontSize: 13.5, color: BRAND.muted, lineHeight: 1.4 }}>
                    {c.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Second half: How it works + AI / gnomcp /context payload
  return (
    <div style={{ width: "100%", height: "100%", ...dotGridStyle, overflow: "hidden" }}>
      <AppNavBar active="how" compact={isVertical} />

      <div style={{ padding: isVertical ? "22px 22px" : "24px 52px" }}>
        <div style={{ marginBottom: 18 }}>
          <h1
            style={{
              fontFamily: "'Archivo Black', sans-serif",
              fontSize: isVertical ? 40 : 48,
              color: BRAND.ink,
              margin: "0 0 6px 0",
            }}
          >
            Four pillars.
          </h1>
          <div style={{ fontSize: 15.5, color: BRAND.muted }}>
            Reusable AVL graph library, Canon governance, interrealm quests, and deterministic AI machine routes.
          </div>
        </div>

        {/* 4 Pillars */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "repeat(2, 1fr)" : "repeat(4, 1fr)",
            gap: 16,
            marginBottom: 24,
          }}
        >
          {[
            { num: "01", title: "Graph library", desc: "AVL-backed, zero persistent maps, O(log n + k) adjacency, JSON & AI-context exporters." },
            { num: "02", title: "Core realm", desc: "Worlds, entities, relations. Quorum + approval voting locks Canon forever." },
            { num: "03", title: "Quest board", desc: "Interrealm consumer rejecting any hero or place that is not Canon." },
            { num: "04", title: "Static viewer", desc: "Zero-build viewer reading Gno.land over abci_query." },
          ].map((p) => (
            <div
              key={p.num}
              style={{
                background: BRAND.card,
                border: `2.5px solid ${BRAND.ink}`,
                borderRadius: 16,
                padding: "16px 18px",
              }}
            >
              <div
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12,
                  fontWeight: 700,
                  color: BRAND.red,
                  marginBottom: 4,
                }}
              >
                {p.num}
              </div>
              <div
                style={{
                  fontFamily: "'Archivo Black', sans-serif",
                  fontSize: 19,
                  color: BRAND.ink,
                  marginBottom: 6,
                }}
              >
                {p.title}
              </div>
              <div style={{ fontSize: 13, color: BRAND.muted, lineHeight: 1.4 }}>{p.desc}</div>
            </div>
          ))}
        </div>

        {/* Bottom Split: Onyx Testnet Routes + Dark AI /context JSON Payload */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "0.95fr 1.15fr",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          <div style={{ ...framedBoxStyle, padding: "22px 24px" }}>
            <div
              style={{
                fontFamily: "'Archivo Black', sans-serif",
                fontSize: 24,
                color: BRAND.ink,
                marginBottom: 8,
              }}
            >
              Live on Onyx Testnet.
            </div>
            <div
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 12.5,
                color: BRAND.muted,
                marginBottom: 18,
              }}
            >
              Direct gnoweb & machine-readable routes
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {[
                { label: "Core Realm →", red: true },
                { label: "Quest Board Realm", blk: true },
                { label: "/json export" },
                { label: "/export Markdown" },
                { label: "/context/ent_000001", active: subFrame >= 95 },
              ].map((btn) => (
                <span
                  key={btn.label}
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    fontSize: 13,
                    fontWeight: 700,
                    padding: "9px 15px",
                    borderRadius: 999,
                    border: `2px solid ${BRAND.ink}`,
                    background: btn.red
                      ? BRAND.red
                      : btn.blk
                      ? BRAND.ink
                      : btn.active
                      ? BRAND.lime
                      : "#ffffff",
                    color: btn.red || btn.blk ? "#ffffff" : BRAND.ink,
                  }}
                >
                  {btn.label}
                </span>
              ))}
            </div>
          </div>

          {/* Dark gnomcp / AI Agent Context Payload */}
          <div
            style={{
              background: "#121217",
              border: `2px solid ${BRAND.lime}`,
              borderRadius: 18,
              padding: "18px 22px",
              color: "#e6e4de",
              fontFamily: "'Space Mono', monospace",
              fontSize: 13,
              lineHeight: 1.55,
              boxShadow: "0 18px 42px rgba(0,0,0,0.4)",
              opacity: contextEnter,
              transform: `translateY(${interpolate(contextEnter, [0, 1], [16, 0])}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 10,
                paddingBottom: 8,
                borderBottom: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <span style={{ color: BRAND.lime, fontWeight: 700 }}>
                GNOMCP / AI AGENT · /context/ent_000001
              </span>
              <span style={{ color: BRAND.gold, fontWeight: 700 }}>CANON TRUTH</span>
            </div>
            <div>{`{`}</div>
            <div style={{ paddingLeft: 18 }}>
              <span style={{ color: "#93c5fd" }}>"entity"</span>: <span style={{ color: "#fde047" }}>"Aria the Wanderer"</span>,
            </div>
            <div style={{ paddingLeft: 18 }}>
              <span style={{ color: "#93c5fd" }}>"is_canon"</span>: <span style={{ color: BRAND.lime }}>true</span>,
            </div>
            <div style={{ paddingLeft: 18 }}>
              <span style={{ color: "#93c5fd" }}>"one_hop_canon"</span>: [
              <span style={{ color: "#fca5a5" }}>"lives_in → Whispering Woods"</span>,{" "}
              <span style={{ color: "#fca5a5" }}>"allied_with → Archivist Veyra"</span>]
            </div>
            <div>{`}`}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
