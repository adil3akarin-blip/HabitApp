import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { colors, FONT_FAMILY } from "../tokens";

const STATS = [
  {
    icon: "🔥",
    label: "Current Streak",
    value: 21,
    unit: "days",
    color: "#E05C5C",
    delay: 10,
  },
  {
    icon: "🏆",
    label: "Best Streak",
    value: 34,
    unit: "days",
    color: "#E8A838",
    delay: 22,
  },
  {
    icon: "✅",
    label: "Total Done",
    value: 187,
    unit: "times",
    color: "#5CAE7A",
    delay: 34,
  },
  {
    icon: "📅",
    label: "Active Habits",
    value: 6,
    unit: "habits",
    color: "#6B9FE8",
    delay: 46,
  },
];

const StatCard: React.FC<{
  stat: (typeof STATS)[0];
  frame: number;
  fps: number;
}> = ({ stat, frame, fps }) => {
  const progress = spring({
    frame: frame - stat.delay,
    fps,
    config: { damping: 18, stiffness: 90, mass: 0.9 },
  });

  const countProgress = interpolate(
    frame,
    [stat.delay + 10, stat.delay + 50],
    [0, stat.value],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const displayValue = Math.round(countProgress);

  return (
    <div
      style={{
        opacity: progress,
        transform: `translateY(${interpolate(progress, [0, 1], [50, 0])}px) scale(${interpolate(progress, [0, 1], [0.9, 1])})`,
        padding: "28px 32px",
        backgroundColor: colors.bgCard,
        borderRadius: 20,
        border: `1px solid ${colors.border}`,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        position: "relative",
        overflow: "hidden",
        minWidth: 240,
      }}
    >
      {/* Glow */}
      <div
        style={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 120,
          height: 120,
          borderRadius: "50%",
          backgroundColor: stat.color,
          opacity: 0.06,
          filter: "blur(30px)",
        }}
      />
      <div style={{ fontSize: 32, marginBottom: 4 }}>{stat.icon}</div>
      <div
        style={{
          fontSize: 56,
          fontWeight: 800,
          color: stat.color,
          letterSpacing: -2,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {displayValue}
      </div>
      <div
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: colors.textSecondary,
          letterSpacing: 0.2,
          textTransform: "uppercase",
        }}
      >
        {stat.label}
      </div>
    </div>
  );
};

const CalendarPreview: React.FC<{ frame: number }> = ({ frame }) => {
  const weeks = 12;
  const days = 7;

  const pattern = [
    [1, 1, 1, 0, 1, 1, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 0, 1, 1],
    [0, 1, 1, 1, 1, 1, 0],
    [1, 1, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1],
    [0, 1, 1, 1, 1, 0, 1],
    [1, 1, 1, 1, 0, 1, 1],
    [1, 0, 1, 1, 1, 1, 0],
    [1, 1, 1, 0, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1],
    [1, 1, 0, 1, 1, 1, 0],
  ];

  return (
    <div style={{ display: "flex", gap: 4 }}>
      {Array.from({ length: weeks }).map((_, w) => (
        <div key={w} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {Array.from({ length: days }).map((_, d) => {
            const isActive = pattern[w][d] === 1;
            const cellDelay = w * 4 + d * 1;
            const cellOpacity = isActive
              ? interpolate(frame, [cellDelay, cellDelay + 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1;
            return (
              <div
                key={d}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  backgroundColor: isActive
                    ? colors.accentA
                    : "rgba(245,240,232,0.06)",
                  opacity: isActive ? cellOpacity : 1,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Scene3Streaks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 20, stiffness: 70, mass: 1 },
  });

  const calendarProgress = spring({
    frame: frame - 60,
    fps,
    config: { damping: 22, stiffness: 60, mass: 1 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 60% at 20% 50%, rgba(232,168,56,0.08) 0%, transparent 60%), ${colors.bg}`,
        fontFamily: FONT_FAMILY,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 60,
      }}
    >
      {/* Title */}
      <div
        style={{
          textAlign: "center",
          opacity: titleProgress,
          transform: `translateY(${interpolate(titleProgress, [0, 1], [-30, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: colors.accentA,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Streak Tracking
        </div>
        <div
          style={{
            fontSize: 58,
            fontWeight: 800,
            color: colors.text,
            letterSpacing: -2.5,
            lineHeight: 1,
          }}
        >
          Every day{" "}
          <span style={{ color: colors.accentA }}>counts</span>
        </div>
      </div>

      {/* Stats grid */}
      <div
        style={{
          display: "flex",
          gap: 16,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {STATS.map((stat, i) => (
          <StatCard key={i} stat={stat} frame={frame} fps={fps} />
        ))}
      </div>

      {/* Calendar strip */}
      <div
        style={{
          opacity: calendarProgress,
          transform: `translateY(${interpolate(calendarProgress, [0, 1], [30, 0])}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            fontSize: 13,
            color: colors.textFaint,
            letterSpacing: 0.5,
            textTransform: "uppercase",
          }}
        >
          Morning Run · Last 12 weeks
        </div>
        <CalendarPreview frame={Math.max(0, frame - 60)} />
      </div>
    </AbsoluteFill>
  );
};
