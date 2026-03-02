import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { colors, FONT_FAMILY } from "../tokens";

const HABIT_COLORS = ["#E8A838", "#5CAE7A", "#6B9FE8", "#C97BE8", "#E87B6B", "#5BC4C4"];

const FloatingGrid: React.FC<{ frame: number }> = ({ frame }) => {
  const cols = 24;
  const rows = 9;

  const pattern: number[][] = Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (_, r) => {
      const seed = (c * 7 + r * 13) % 17;
      return seed > 5 ? 1 : 0;
    })
  );

  const colorMap: string[][] = Array.from({ length: cols }, (_, c) =>
    Array.from({ length: rows }, (_, r) => {
      const idx = (c + r * 3) % HABIT_COLORS.length;
      return HABIT_COLORS[idx];
    })
  );

  return (
    <div style={{ display: "flex", gap: 4 }}>
      {pattern.map((col, c) => (
        <div key={c} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {col.map((cell, r) => {
            const isActive = cell === 1;
            const delay = c * 3 + r * 2;
            const opacity = isActive
              ? interpolate(frame, [delay, delay + 10], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1;
            return (
              <div
                key={r}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 3,
                  backgroundColor: isActive
                    ? colorMap[c][r]
                    : "rgba(245,240,232,0.04)",
                  opacity: isActive ? opacity * 0.7 : 1,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Scene5CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gridOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  const iconProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 16, stiffness: 80, mass: 1 },
  });

  const titleProgress = spring({
    frame: frame - 22,
    fps,
    config: { damping: 18, stiffness: 70, mass: 1 },
  });

  const subtitleProgress = spring({
    frame: frame - 36,
    fps,
    config: { damping: 20, stiffness: 65, mass: 1 },
  });

  const ctaProgress = spring({
    frame: frame - 52,
    fps,
    config: { damping: 16, stiffness: 90, mass: 0.8 },
  });

  const badgeProgress = spring({
    frame: frame - 68,
    fps,
    config: { damping: 20, stiffness: 70, mass: 1 },
  });

  const glowOpacity = interpolate(frame, [30, 80], [0, 1], {
    extrapolateRight: "clamp",
  });

  const features = [
    { icon: "◼", label: "Visual habit grids" },
    { icon: "🔥", label: "Streak tracking" },
    { icon: "⚡", label: "AI momentum engine" },
    { icon: "📅", label: "Calendar history" },
  ];

  return (
    <AbsoluteFill
      style={{
        background: colors.bg,
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      {/* Background grid */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%) rotate(-6deg) scale(1.3)",
          opacity: gridOpacity * 0.15,
        }}
      >
        <FloatingGrid frame={frame} />
      </div>

      {/* Radial glow */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, rgba(232,168,56,0.18) 0%, transparent 65%)",
          opacity: glowOpacity,
          filter: "blur(20px)",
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
            width: 140,
            height: 140,
            borderRadius: 32,
            background: `linear-gradient(145deg, #2A2420 0%, #1A1510 100%)`,
            border: `1.5px solid rgba(232,168,56,0.35)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 40,
            boxShadow:
              "0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(232,168,56,0.2), inset 0 1px 0 rgba(245,240,232,0.08)",
            opacity: iconProgress,
            transform: `scale(${interpolate(iconProgress, [0, 1], [0.5, 1])})`,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 16px)",
              gridTemplateRows: "repeat(5, 16px)",
              gap: 4,
            }}
          >
            {[
              1, 1, 0, 1, 1,
              1, 0, 1, 1, 0,
              0, 1, 1, 0, 1,
              1, 1, 0, 1, 1,
              1, 0, 1, 1, 1,
            ].map((v, i) => (
              <div
                key={i}
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 4,
                  backgroundColor:
                    v === 1 ? colors.accentA : "rgba(245,240,232,0.06)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 80,
            fontWeight: 800,
            color: colors.text,
            letterSpacing: -4,
            lineHeight: 1,
            textAlign: "center",
            marginBottom: 16,
            opacity: titleProgress,
            transform: `translateY(${interpolate(titleProgress, [0, 1], [40, 0])}px)`,
          }}
        >
          Habit<span style={{ color: colors.accentA }}> Grid</span>
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 24,
            fontWeight: 400,
            color: colors.textSecondary,
            letterSpacing: -0.5,
            textAlign: "center",
            marginBottom: 52,
            opacity: subtitleProgress,
            transform: `translateY(${interpolate(subtitleProgress, [0, 1], [25, 0])}px)`,
          }}
        >
          Build habits that actually stick.
        </div>

        {/* Feature list */}
        <div
          style={{
            display: "flex",
            gap: 20,
            marginBottom: 52,
            opacity: ctaProgress,
            transform: `translateY(${interpolate(ctaProgress, [0, 1], [20, 0])}px)`,
          }}
        >
          {features.map((f, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 20px",
                backgroundColor: colors.bgCard,
                borderRadius: 999,
                border: `1px solid ${colors.border}`,
              }}
            >
              <span style={{ fontSize: 14 }}>{f.icon}</span>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  color: colors.textSecondary,
                  letterSpacing: -0.1,
                }}
              >
                {f.label}
              </span>
            </div>
          ))}
        </div>

        {/* App Store badge */}
        <div
          style={{
            opacity: badgeProgress,
            transform: `scale(${interpolate(badgeProgress, [0, 1], [0.8, 1])})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              padding: "16px 48px",
              borderRadius: 16,
              background: `linear-gradient(135deg, ${colors.accentA} 0%, ${colors.accentB} 100%)`,
              boxShadow: `0 8px 40px rgba(232,168,56,0.4), 0 2px 8px rgba(0,0,0,0.3)`,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span style={{ fontSize: 24 }}>⬇</span>
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: "rgba(20,18,16,0.7)",
                  letterSpacing: 0.5,
                  textTransform: "uppercase",
                }}
              >
                Download on the
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: colors.bg,
                  letterSpacing: -0.5,
                  lineHeight: 1.1,
                }}
              >
                App Store
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: 14,
              color: colors.textFaint,
              letterSpacing: 0.2,
            }}
          >
            Free · iOS
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
