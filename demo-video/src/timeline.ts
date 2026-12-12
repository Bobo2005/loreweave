export const FPS = 30;
export const BPM = 120;
export const FRAMES_PER_BEAT = 15; // 0.5s
export const FRAMES_PER_BAR = 60;  // 2.0s
export const TOTAL_SECONDS = 156;
export const TOTAL_FRAMES = TOTAL_SECONDS * FPS; // 4680

export type SceneId =
  | "cover"
  | "overview"
  | "graph"
  | "create"
  | "quests"
  | "leaderboard"
  | "outro";

export interface CaptionCardConfig {
  step: string;
  label: string;
  headline: string;
  support: string;
  side: "left" | "right";
}

export interface SceneConfig {
  id: SceneId;
  startFrame: number;
  durationFrames: number;
  tabIndex: number; // 0..5 for browser tabs, -1 for cover/outro
  url: string;
  caption?: CaptionCardConfig;
}

export const BROWSER_TABS = [
  "1 OVERVIEW",
  "2 GRAPH",
  "3 CREATE & CANON",
  "4 QUESTS",
  "5 LEADERBOARD",
  "6 HOW IT WORKS",
] as const;

export const SCENES: Record<SceneId, SceneConfig> = {
  cover: {
    id: "cover",
    startFrame: 0,
    durationFrames: 240, // 8s (4 bars)
    tabIndex: -1,
    url: "bobo2005.github.io/loreweave/index.html",
  },
  overview: {
    id: "overview",
    startFrame: 240,
    durationFrames: 540, // 18s (9 bars)
    tabIndex: 0,
    url: "bobo2005.github.io/loreweave/index.html",
    caption: {
      step: "01",
      label: "ON-CHAIN WORLD GRAPH",
      headline: "Write the lore. Vote it into Canon.",
      support: "Checked by quorum on Gno.land, never guessed.",
      side: "right",
    },
  },
  graph: {
    id: "graph",
    startFrame: 780,
    durationFrames: 840, // 28s (14 bars)
    tabIndex: 1,
    url: "bobo2005.github.io/loreweave/graph.html",
    caption: {
      step: "02",
      label: "THE CONSTELLATION",
      headline: "Every entity, linked and inspectable.",
      support: "Six entity types, directed edges, and live gold Canon rings.",
      side: "left",
    },
  },
  create: {
    id: "create",
    startFrame: 1620,
    durationFrames: 900, // 30s (15 bars)
    tabIndex: 2,
    url: "bobo2005.github.io/loreweave/create.html",
    caption: {
      step: "03",
      label: "QUORUM CANON LOCK",
      headline: "Draft freely. Lock forever.",
      support: "Once quorum and approval pass, even the creator cannot alter Canon.",
      side: "right",
    },
  },
  quests: {
    id: "quests",
    startFrame: 2520,
    durationFrames: 900, // 30s (15 bars)
    tabIndex: 3,
    url: "bobo2005.github.io/loreweave/quests.html",
    caption: {
      step: "04",
      label: "INTERREALM COMPOSABILITY",
      headline: "Rejects drafts. Unlocks Canon.",
      support: "A live quest realm imports Loreweave and enforces IsCanon() on-chain.",
      side: "left",
    },
  },
  leaderboard: {
    id: "leaderboard",
    startFrame: 3420,
    durationFrames: 840, // 28s (14 bars): first 14s leaderboard, next 14s how-it-works + /context
    tabIndex: 4,
    url: "bobo2005.github.io/loreweave/leaderboard.html",
    caption: {
      step: "05",
      label: "PROOF-OF-LORE & AI CONTEXT",
      headline: "Reward builders. Ground AI agents.",
      support: "Weighted contributor scores and deterministic /json & /context routes.",
      side: "right",
    },
  },
  outro: {
    id: "outro",
    startFrame: 4260,
    durationFrames: 420, // 14s (7 bars)
    tabIndex: 5,
    url: "bobo2005.github.io/loreweave/index.html",
  },
};

export type SfxType = "whoosh" | "click" | "type" | "chime" | "lock" | "reject";

export interface SfxCue {
  frame: number;
  type: SfxType;
}

// Single source of truth for all interface sounds — exact frame match to animations
export const SFX_CUES: SfxCue[] = [
  // Scene transitions (on exact bar boundaries)
  { frame: 240, type: "whoosh" },
  { frame: 780, type: "whoosh" },
  { frame: 1620, type: "whoosh" },
  { frame: 2520, type: "whoosh" },
  { frame: 3420, type: "whoosh" },
  { frame: 3840, type: "whoosh" }, // sub-cut to How It Works
  { frame: 4260, type: "whoosh" },

  // Scene 2: Graph interactions (startFrame = 780)
  { frame: 780 + 135, type: "click" }, // click The Gnome Tavern pill
  { frame: 780 + 275, type: "click" }, // click Aetheria pill
  { frame: 780 + 390, type: "click" }, // toggle Canon only
  { frame: 780 + 445, type: "click" }, // toggle Always show edge labels
  { frame: 780 + 545, type: "click" }, // click Aria the Wanderer node
  { frame: 780 + 552, type: "chime" }, // inspector opens

  // Scene 3: Create & Canon Lock (startFrame = 1620)
  { frame: 1620 + 95, type: "type" },
  { frame: 1620 + 115, type: "type" },
  { frame: 1620 + 135, type: "type" },
  { frame: 1620 + 155, type: "type" },
  { frame: 1620 + 175, type: "type" },
  { frame: 1620 + 245, type: "click" }, // Publish Entity via Adena
  { frame: 1620 + 270, type: "chime" }, // CreateEntity confirmed (DRAFT)
  { frame: 1620 + 420, type: "click" }, // Vote +1 (1/3)
  { frame: 1620 + 470, type: "click" }, // Vote +1 (2/3)
  { frame: 1620 + 520, type: "click" }, // Vote +1 (3/3)
  { frame: 1620 + 545, type: "lock" },  // Flips to CANON — LOCKED
  { frame: 1620 + 700, type: "click" }, // Attempt UpdateEntity()
  { frame: 1620 + 720, type: "reject" }, // BLOCKED: Canon immutable

  // Scene 4: Canon-Gated Quests (startFrame = 2520)
  { frame: 2520 + 185, type: "click" }, // Submit with DRAFT hero
  { frame: 2520 + 215, type: "reject" }, // REVERT: IsCanon(hero) == false
  { frame: 2520 + 415, type: "click" }, // Switch to Aria the Wanderer
  { frame: 2520 + 470, type: "click" }, // Select Whispering Woods
  { frame: 2520 + 515, type: "type" },
  { frame: 2520 + 535, type: "type" },
  { frame: 2520 + 555, type: "type" },
  { frame: 2520 + 605, type: "click" }, // Post Quest via Adena
  { frame: 2520 + 640, type: "lock" },  // PASSED & Quest added to Active Quests

  // Scene 5: Leaderboard & How it works (startFrame = 3420)
  { frame: 3420 + 510, type: "click" }, // Click /json /context route
  { frame: 3420 + 530, type: "chime" }, // AI context card appears

  // Scene 6: Outro (startFrame = 4260)
  { frame: 4260 + 30, type: "chime" },
];

export const BRAND = {
  bg: "#e4e2dd",
  dot: "#c9c6bf",
  ink: "#0d0d0d",
  card: "#f6f5f1",
  red: "#d62828",
  lime: "#8cf26b",
  purple: "#5b3fe0",
  orange: "#ff7a2f",
  gold: "#f0b400",
  muted: "#55534d",
  darkBg: "#121215",
  darkCard: "#1b1b20",
  darkBorder: "#2c2c34",
};

export const ENTITY_TYPES = {
  character: { badge: "C", color: "#5b3fe0", textColor: "#ffffff" },
  place: { badge: "P", color: "#8cf26b", textColor: "#0d0d0d" },
  event: { badge: "E", color: "#ff7a2f", textColor: "#0d0d0d" },
  item: { badge: "I", color: "#d62828", textColor: "#ffffff" },
  concept: { badge: "K", color: "#f6f5f1", textColor: "#0d0d0d" },
  faction: { badge: "F", color: "#9a9a9a", textColor: "#0d0d0d" },
} as const;
