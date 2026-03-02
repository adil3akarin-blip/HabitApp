import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Series,
  useCurrentFrame,
} from "remotion";
import { colors, FONT_FAMILY } from "./tokens";
import { Scene1Hero } from "./scenes/Scene1Hero";
import { Scene2Grid } from "./scenes/Scene2Grid";
import { Scene3Streaks } from "./scenes/Scene3Streaks";
import { Scene4Momentum } from "./scenes/Scene4Momentum";
import { Scene5CTA } from "./scenes/Scene5CTA";

const TRANSITION_DURATION = 18;

const FadeTransition: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, TRANSITION_DURATION], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      {children}
    </AbsoluteFill>
  );
};

export const AppStoreVideo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bg,
        fontFamily: FONT_FAMILY,
      }}
    >
      <Series>
        <Series.Sequence durationInFrames={90}>
          <FadeTransition>
            <Scene1Hero />
          </FadeTransition>
        </Series.Sequence>

        <Series.Sequence durationInFrames={100}>
          <FadeTransition>
            <Scene2Grid />
          </FadeTransition>
        </Series.Sequence>

        <Series.Sequence durationInFrames={100}>
          <FadeTransition>
            <Scene3Streaks />
          </FadeTransition>
        </Series.Sequence>

        <Series.Sequence durationInFrames={100}>
          <FadeTransition>
            <Scene4Momentum />
          </FadeTransition>
        </Series.Sequence>

        <Series.Sequence durationInFrames={110}>
          <FadeTransition>
            <Scene5CTA />
          </FadeTransition>
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
