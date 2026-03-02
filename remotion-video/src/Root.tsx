import React from "react";
import { Composition } from "remotion";
import { AppStoreVideo } from "./AppStoreVideo";

const FPS = 30;
// Scene durations: 90 + 100 + 100 + 100 + 110 = 500 frames
const TOTAL_FRAMES = 500;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AppStoreVideo"
        component={AppStoreVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1920}
        height={1080}
      />
    </>
  );
};
