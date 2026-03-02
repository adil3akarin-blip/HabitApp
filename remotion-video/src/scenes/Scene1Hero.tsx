import React from "react";
import {
    AbsoluteFill,
    interpolate,
    spring,
    useCurrentFrame,
    useVideoConfig,
} from "remotion";
import { colors, FONT_FAMILY } from "../tokens";

const GridDot: React.FC<{
  active: boolean;
  color: string;
  delay: number;
  frame: number;
  fps: number;
}> = ({ active, color, delay, frame, fps }) => {
  const opacity = active
    ? interpolate(frame, [delay, delay + 8], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0.06;

  return (
    <div
      style={{
        width: 10,
        height: 10,
        borderRadius: 2,
        backgroundColor: active ? color : "rgba(245,240,232,0.06)",
        opacity: active ? opacity : 1,
        transition: "all 0.3s",
      }}
    />
  );
};

const HABIT_COLORS = ["#E8A838", "#5CAE7A", "#6B9FE8", "#C97BE8", "#E87B6B"];

function buildGridData() {
  const rows = 7;
  const cols = 18;
  const result: { active: boolean; color: string; delay: number }[][] = [];

  const patterns = [
    [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1],
    [0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0],
    [1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1],
    [0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1],
  ];

  for (let r = 0; r < rows; r++) {
    const row: { active: boolean; color: string; delay: number }[] = [];
    for (let c = 0; c < cols; c++) {
      const habitIdx = r % patterns.length;
      const active = patterns[habitIdx][c] === 1;
      row.push({
        active,
        color: HABIT_COLORS[habitIdx],
        delay: c * 2 + r * 1,
      });
    }
    result.push(row);
  }
  return result;
}

const gridData = buildGridData();

export const Scene1Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 18, stiffness: 80, mass: 1 },
  });

  const subtitleProgress = spring({
    frame: frame - 28,
    fps,
    config: { damping: 20, stiffness: 70, mass: 1 },
  });

  const taglineProgress = spring({
    frame: frame - 44,
    fps,
    config: { damping: 22, stiffness: 60, mass: 1 },
  });

  const gridOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const glowOpacity = interpolate(frame, [20, 60], [0, 0.6], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 60% at 50% 110%, rgba(232,168,56,0.12) 0%, transparent 70%), ${colors.bg}`,
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      {/* Background grid */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          opacity: gridOpacity * 0.18,
          transform: "rotate(-8deg) scale(1.4)",
        }}
      >
        {gridData.map((row, r) => (
          <div key={r} style={{ display: "flex", gap: 3 }}>
            {row.map((cell, c) => (
              <GridDot
                key={c}
                active={cell.active}
                color={cell.color}
                delay={cell.delay}
                frame={frame}
                fps={fps}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Ambient glow */}
      <div
        style={{
          position: "absolute",
          bottom: -200,
          left: "50%",
          transform: "translateX(-50%)",
          width: 800,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, rgba(232,168,56,0.25) 0%, transparent 70%)",
          opacity: glowOpacity,
          filter: "blur(40px)",
        }}
      />

      {/* Main content */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 0,
        }}
      >
        {/* App icon */}
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: 28,
            background: `linear-gradient(145deg, #2A2420 0%, #1A1510 100%)`,
            border: `1.5px solid rgba(232,168,56,0.3)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 36,
            boxShadow:
              "0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(232,168,56,0.15), inset 0 1px 0 rgba(245,240,232,0.08)",
            opacity: titleProgress,
            transform: `scale(${interpolate(titleProgress, [0, 1], [0.6, 1])})`,
          }}
        >
          {/* Mini grid icon */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 14px)",
              gridTemplateRows: "repeat(5, 14px)",
              gap: 3,
            }}
          >
            {[
              1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1,
              0, 1, 1, 1,
            ].map((v, i) => (
              <div
                key={i}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  backgroundColor:
                    v === 1 ? colors.accentA : "rgba(245,240,232,0.06)",
                }}
              />
            ))}
          </div>
        </div>

        {/* App name */}
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: colors.text,
            letterSpacing: -3,
            lineHeight: 1,
            marginBottom: 12,
            opacity: titleProgress,
            transform: `translateY(${interpolate(titleProgress, [0, 1], [40, 0])}px)`,
          }}
        >
          Habit
          <span style={{ color: colors.accentA }}> Grid</span>
        </div>

        {/* Subtitle */}
        <div
          style={{
            fontSize: 26,
            fontWeight: 500,
            color: colors.textSecondary,
            letterSpacing: -0.5,
            marginBottom: 48,
            opacity: subtitleProgress,
            transform: `translateY(${interpolate(subtitleProgress, [0, 1], [30, 0])}px)`,
          }}
        >
          Build habits that stick.
        </div>

        {/* Feature pills */}
        <div
          style={{
            display: "flex",
            gap: 12,
            opacity: taglineProgress,
            transform: `translateY(${interpolate(taglineProgress, [0, 1], [20, 0])}px)`,
          }}
        >
          {["Visual Grid", "Streak Tracking", "AI Momentum"].map(
            (label, i) => (
              <div
                key={i}
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  background: colors.glassStrong,
                  border: `1px solid ${colors.borderStrong}`,
                  fontSize: 15,
                  fontWeight: 600,
                  color: colors.textSecondary,
                  letterSpacing: -0.2,
                }}
              >
                {label}
              </div>
            )
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
