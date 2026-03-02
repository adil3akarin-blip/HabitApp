import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PhoneMockup } from "../components/PhoneMockup";
import { colors, FONT_FAMILY } from "../tokens";

const HABITS = [
  {
    name: "Morning Run",
    icon: "🏃",
    color: "#E8A838",
    streak: 14,
    pattern: [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1],
  },
  {
    name: "Read 30 min",
    icon: "📚",
    color: "#5CAE7A",
    streak: 7,
    pattern: [0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
  },
  {
    name: "Meditate",
    icon: "🧘",
    color: "#6B9FE8",
    streak: 21,
    pattern: [1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
  },
  {
    name: "Drink Water",
    icon: "💧",
    color: "#5BC4C4",
    streak: 5,
    pattern: [1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1],
  },
];

const MiniGrid: React.FC<{
  pattern: number[];
  color: string;
  frame: number;
  startDelay: number;
}> = ({ pattern, color, frame, startDelay }) => {
  const cols = 7;
  const rows = 3;
  const cells = pattern.slice(0, cols * rows);

  return (
    <div style={{ display: "flex", gap: 2, flex: 1, justifyContent: "flex-end" }}>
      {Array.from({ length: cols }).map((_, c) => (
        <div key={c} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {Array.from({ length: rows }).map((_, r) => {
            const idx = c * rows + r;
            const isActive = cells[idx] === 1;
            const cellDelay = startDelay + c * 3 + r;
            const cellOpacity = isActive
              ? interpolate(frame, [cellDelay, cellDelay + 6], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1;
            return (
              <div
                key={r}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 2,
                  backgroundColor: isActive
                    ? color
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

const HabitCardMock: React.FC<{
  habit: (typeof HABITS)[0];
  index: number;
  frame: number;
  fps: number;
}> = ({ habit, index, frame, fps }) => {
  const cardDelay = index * 8;
  const cardProgress = spring({
    frame: frame - cardDelay,
    fps,
    config: { damping: 20, stiffness: 100, mass: 0.8 },
  });

  const isChecked = frame > 40 + index * 6;
  const checkScale = spring({
    frame: frame - (40 + index * 6),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.6 },
  });

  return (
    <div
      style={{
        opacity: cardProgress,
        transform: `translateY(${interpolate(cardProgress, [0, 1], [30, 0])}px)`,
        padding: "12px 14px",
        backgroundColor: colors.bgCard,
        borderRadius: 12,
        border: `1px solid ${colors.border}`,
        marginBottom: 8,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            backgroundColor: habit.color + "20",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
          }}
        >
          {habit.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: colors.text,
              letterSpacing: -0.2,
            }}
          >
            {habit.name}
          </div>
        </div>
        {/* Check button */}
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: isChecked ? habit.color : colors.glassStrong,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${isChecked ? interpolate(checkScale, [0, 1], [0.7, 1]) : 1})`,
            boxShadow: isChecked
              ? `0 0 16px ${habit.color}60`
              : "none",
          }}
        >
          <span
            style={{
              fontSize: 16,
              color: isChecked ? "#fff" : colors.textSecondary,
            }}
          >
            {isChecked ? "✓" : "+"}
          </span>
        </div>
      </div>

      {/* Stats + Grid row */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 10, color: colors.danger }}>🔥</span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: colors.text,
                letterSpacing: -0.3,
              }}
            >
              {habit.streak}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 10, color: colors.accentA }}>🏆</span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: colors.text,
                letterSpacing: -0.3,
              }}
            >
              {habit.streak + 7}
            </span>
          </div>
        </div>
        <MiniGrid
          pattern={habit.pattern}
          color={habit.color}
          frame={frame}
          startDelay={cardDelay + 10}
        />
      </div>
    </div>
  );
};

const PhoneScreen: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: colors.bg,
        fontFamily: FONT_FAMILY,
        paddingTop: 60,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "0 16px 12px",
          borderBottom: `1px solid ${colors.border}`,
          marginBottom: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: colors.text,
              letterSpacing: -0.4,
            }}
          >
            Habits
          </div>
          <div
            style={{
              fontSize: 12,
              color: colors.textSecondary,
              marginTop: 2,
            }}
          >
            3/4 done today
          </div>
        </div>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 9,
            backgroundColor: colors.accentA,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            color: colors.bg,
            fontWeight: 700,
          }}
        >
          +
        </div>
      </div>

      {/* Habit cards */}
      <div style={{ padding: "0 12px" }}>
        {HABITS.map((habit, i) => (
          <HabitCardMock key={i} habit={habit} index={i} frame={frame} fps={fps} />
        ))}
      </div>
    </div>
  );
};

export const Scene2Grid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 22, stiffness: 60, mass: 1.2 },
  });

  const labelProgress = spring({
    frame: frame - 30,
    fps,
    config: { damping: 20, stiffness: 70, mass: 1 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 100% 80% at 80% 50%, rgba(232,168,56,0.08) 0%, transparent 60%), ${colors.bg}`,
        fontFamily: FONT_FAMILY,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Left label */}
      <div
        style={{
          position: "absolute",
          left: 100,
          top: "50%",
          transform: `translateY(-50%) translateX(${interpolate(labelProgress, [0, 1], [-40, 0])}px)`,
          opacity: labelProgress,
          maxWidth: 340,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: colors.accentA,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          Visual Tracking
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 800,
            color: colors.text,
            letterSpacing: -2,
            lineHeight: 1.05,
            marginBottom: 20,
          }}
        >
          See your
          <br />
          progress
          <br />
          <span style={{ color: colors.accentA }}>at a glance</span>
        </div>
        <div
          style={{
            fontSize: 18,
            fontWeight: 400,
            color: colors.textSecondary,
            lineHeight: 1.6,
          }}
        >
          GitHub-style contribution grids
          <br />
          for every habit you track.
        </div>
      </div>

      {/* Phone */}
      <div
        style={{
          position: "absolute",
          right: 120,
          top: "50%",
          transform: `translateY(-50%) translateY(${interpolate(phoneProgress, [0, 1], [80, 0])}px)`,
          opacity: phoneProgress,
        }}
      >
        <PhoneMockup scale={0.82}>
          <PhoneScreen frame={frame} fps={fps} />
        </PhoneMockup>
      </div>
    </AbsoluteFill>
  );
};
