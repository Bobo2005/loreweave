import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { SCENES } from "./timeline";
import { GlobalStyles } from "./components/Brand";
import { BrowserFrame, CaptionCard, SubtitleBar } from "./components/Chrome";
import { Scene0Cover } from "./scenes/Scene0Cover";
import { Scene1Overview } from "./scenes/Scene1Overview";
import { Scene2Graph } from "./scenes/Scene2Graph";
import { Scene3Create } from "./scenes/Scene3Create";
import { Scene4Quests } from "./scenes/Scene4Quests";
import { Scene5Leaderboard } from "./scenes/Scene5Leaderboard";
import { Scene6Outro } from "./scenes/Scene6Outro";
import voTimings from "./vo_timings.json";

export const LoreweaveDemo: React.FC<{ isVertical?: boolean }> = ({
  isVertical = false,
}) => {
  const frame = useCurrentFrame();

  // Dynamic browser tab & URL for Scene 5 sub-cut (Leaderboard -> How it works at frame 3420 + 420 = 3840)
  const scene5Sub = frame >= SCENES.leaderboard.startFrame + 420;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0c0f" }}>
      <GlobalStyles />

      {/* Original Procedural Soundtrack (156s @ 120 BPM) */}
      <Audio src={staticFile("audio/soundtrack.wav")} volume={1} />

      {/* Synced UI SFX Track (timed from timeline.ts) */}
      <Audio src={staticFile("audio/sfx.wav")} volume={0.95} />

      {/* Clean Studio Voiceover Clips (exact startFrame from vo_timings.json) */}
      {voTimings.map((seg) => (
        <Sequence key={seg.id} from={seg.startFrame}>
          <Audio src={staticFile(seg.src)} volume={1} />
        </Sequence>
      ))}

      {/* Scene 0: Cover Card / Frame 0 Thumbnail (0:00 - 0:08) */}
      <Sequence
        from={SCENES.cover.startFrame}
        durationInFrames={SCENES.cover.durationFrames}
      >
        <Scene0Cover isVertical={isVertical} />
      </Sequence>

      {/* Scene 1: Overview (0:08 - 0:26) */}
      <Sequence
        from={SCENES.overview.startFrame}
        durationInFrames={SCENES.overview.durationFrames}
      >
        <BrowserFrame
          url={SCENES.overview.url}
          activeTab={SCENES.overview.tabIndex}
          isVertical={isVertical}
        >
          <Scene1Overview isVertical={isVertical} />
        </BrowserFrame>
        {SCENES.overview.caption && (
          <CaptionCard
            config={SCENES.overview.caption}
            sceneLocalFrame={frame - SCENES.overview.startFrame}
            isVertical={isVertical}
          />
        )}
      </Sequence>

      {/* Scene 2: The Constellation Graph (0:26 - 0:54) */}
      <Sequence
        from={SCENES.graph.startFrame}
        durationInFrames={SCENES.graph.durationFrames}
      >
        <BrowserFrame
          url={SCENES.graph.url}
          activeTab={SCENES.graph.tabIndex}
          isVertical={isVertical}
        >
          <Scene2Graph isVertical={isVertical} />
        </BrowserFrame>
        {SCENES.graph.caption && (
          <CaptionCard
            config={SCENES.graph.caption}
            sceneLocalFrame={frame - SCENES.graph.startFrame}
            isVertical={isVertical}
          />
        )}
      </Sequence>

      {/* Scene 3: Create Studio & Canon Lock (0:54 - 1:24) */}
      <Sequence
        from={SCENES.create.startFrame}
        durationInFrames={SCENES.create.durationFrames}
      >
        <BrowserFrame
          url={SCENES.create.url}
          activeTab={SCENES.create.tabIndex}
          isVertical={isVertical}
        >
          <Scene3Create isVertical={isVertical} />
        </BrowserFrame>
        {SCENES.create.caption && (
          <CaptionCard
            config={SCENES.create.caption}
            sceneLocalFrame={frame - SCENES.create.startFrame}
            isVertical={isVertical}
          />
        )}
      </Sequence>

      {/* Scene 4: Canon-Gated Quests (1:24 - 1:54) */}
      <Sequence
        from={SCENES.quests.startFrame}
        durationInFrames={SCENES.quests.durationFrames}
      >
        <BrowserFrame
          url={SCENES.quests.url}
          activeTab={SCENES.quests.tabIndex}
          isVertical={isVertical}
        >
          <Scene4Quests isVertical={isVertical} />
        </BrowserFrame>
        {SCENES.quests.caption && (
          <CaptionCard
            config={SCENES.quests.caption}
            sceneLocalFrame={frame - SCENES.quests.startFrame}
            isVertical={isVertical}
          />
        )}
      </Sequence>

      {/* Scene 5: Proof-of-Lore Leaderboard & How It Works / AI Context (1:54 - 2:22) */}
      <Sequence
        from={SCENES.leaderboard.startFrame}
        durationInFrames={SCENES.leaderboard.durationFrames}
      >
        <BrowserFrame
          url={
            scene5Sub
              ? "bobo2005.github.io/loreweave/how-it-works.html"
              : SCENES.leaderboard.url
          }
          activeTab={scene5Sub ? 5 : 4}
          isVertical={isVertical}
        >
          <Scene5Leaderboard isVertical={isVertical} />
        </BrowserFrame>
        {SCENES.leaderboard.caption && (
          <CaptionCard
            config={SCENES.leaderboard.caption}
            sceneLocalFrame={frame - SCENES.leaderboard.startFrame}
            isVertical={isVertical}
          />
        )}
      </Sequence>

      {/* Scene 6: Closing "TEST IT YOURSELF" Modal (2:22 - 2:36) */}
      <Sequence
        from={SCENES.outro.startFrame}
        durationInFrames={SCENES.outro.durationFrames}
      >
        <Scene6Outro isVertical={isVertical} />
      </Sequence>

      {/* Synchronized Word-Highlighted Subtitle Bar */}
      <SubtitleBar isVertical={isVertical} />
    </AbsoluteFill>
  );
};
