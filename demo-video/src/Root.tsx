import React from "react";
import { Composition } from "remotion";
import { FPS, TOTAL_FRAMES } from "./timeline";
import { LoreweaveDemo } from "./LoreweaveDemo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LoreweaveDemo16x9"
        component={LoreweaveDemo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ isVertical: false }}
      />
      <Composition
        id="LoreweaveDemo9x16"
        component={LoreweaveDemo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ isVertical: true }}
      />
    </>
  );
};
