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

const MomentumCard: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const momentum = 78;
  const barProgress = spring({
    frame: frame - 20,
    fps,
    config: { damping: 24, stiffness: 50, mass: 1 },
  });

  const barWidth = interpolate(barProgress, [0, 1], [0, momentum]);

  const stateColor = "#E8A838";

  return (
    <div
      style={{
        padding: "14px 16px",
        backgroundColor: colors.bgCard,
        borderRadius: 12,
        border: `1px solid ${colors.border}`,
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: stateColor,
            }}
          />
          <span
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: colors.text,
              letterSpacing: -0.2,
            }}
          >
            Momentum
          </span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: stateColor,
              letterSpacing: -0.5,
              lineHeight: 1,
            }}
          >
            {Math.round(interpolate(barProgress, [0, 1], [0, momentum]))}%
          </div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 500,
              color: stateColor,
              marginTop: 1,
            }}
          >
            Rising
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div
        style={{
          height: 4,
          borderRadius: 2,
          backgroundColor: colors.glassStrong,
          overflow: "hidden",
          marginBottom: 14,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${barWidth}%`,
            borderRadius: 2,
            backgroundColor: stateColor,
          }}
        />
      </div>

      {/* Tomorrow chance */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginBottom: 12,
        }}
      >
        <span style={{ fontSize: 12, color: colors.textSecondary }}>→</span>
        <span
          style={{
            flex: 1,
            fontSize: 12,
            fontWeight: 500,
            color: colors.textSecondary,
          }}
        >
          Tomorrow chance
        </span>
        <span
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "#E8A838",
            letterSpacing: -0.3,
          }}
        >
          82%
        </span>
      </div>

      {/* What-if */}
      <div
        style={{
          padding: "10px 12px",
          backgroundColor: colors.glass,
          borderRadius: 6,
          marginBottom: 12,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: 2.5,
              backgroundColor: colors.success,
            }}
          />
          <span
            style={{
              flex: 1,
              fontSize: 11,
              fontWeight: 500,
              color: colors.textSecondary,
            }}
          >
            If you do it today
          </span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: colors.success,
              letterSpacing: -0.2,
            }}
          >
            89%
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: 2.5,
              backgroundColor: colors.danger + "80",
            }}
          />
          <span
            style={{
              flex: 1,
              fontSize: 11,
              fontWeight: 500,
              color: colors.textSecondary,
            }}
          >
            If you skip today
          </span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: colors.textSecondary,
              letterSpacing: -0.2,
            }}
          >
            61%
          </span>
        </div>
      </div>

      {/* Insight text */}
      <div
        style={{
          fontSize: 12,
          fontWeight: 500,
          color: colors.textMuted,
          lineHeight: 1.5,
        }}
      >
        You're on a strong run. Completing today raises your 7-day probability
        by 28%.
      </div>
    </div>
  );
};

const PhoneScreen: React.FC<{ frame: number; fps: number }> = ({
  frame,
  fps,
}) => {
  const cardProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 20, stiffness: 80, mass: 1 },
  });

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
      {/* Back header */}
      <div
        style={{
          padding: "0 16px 12px",
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderBottom: `1px solid ${colors.border}`,
          marginBottom: 16,
        }}
      >
        <span style={{ fontSize: 16, color: colors.accentA }}>‹</span>
        <div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: colors.text,
              letterSpacing: -0.3,
            }}
          >
            Morning Run
          </div>
        </div>
      </div>

      <div style={{ padding: "0 12px", display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Stats pills */}
        <div
          style={{
            display: "flex",
            gap: 8,
            opacity: cardProgress,
            transform: `translateY(${interpolate(cardProgress, [0, 1], [20, 0])}px)`,
          }}
        >
          {[
            { icon: "🔥", label: "streak", value: "21" },
            { icon: "🏆", label: "best", value: "34" },
            { icon: "✅", label: "total", value: "187" },
          ].map((pill, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                padding: "8px 10px",
                backgroundColor: colors.bgCard,
                borderRadius: 10,
                border: `1px solid ${colors.border}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <span style={{ fontSize: 14 }}>{pill.icon}</span>
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: colors.text,
                  letterSpacing: -0.3,
                }}
              >
                {pill.value}
              </span>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 500,
                  color: colors.textFaint,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                {pill.label}
              </span>
            </div>
          ))}
        </div>

        {/* Momentum card */}
        <div
          style={{
            opacity: cardProgress,
            transform: `translateY(${interpolate(cardProgress, [0, 1], [30, 0])}px)`,
          }}
        >
          <MomentumCard frame={frame} fps={fps} />
        </div>
      </div>
    </div>
  );
};

export const Scene4Momentum: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame: frame - 5,
    fps,
    config: { damping: 22, stiffness: 60, mass: 1.2 },
  });

  const labelProgress = spring({
    frame: frame - 25,
    fps,
    config: { damping: 20, stiffness: 70, mass: 1 },
  });

  const chip1Progress = spring({
    frame: frame - 40,
    fps,
    config: { damping: 20, stiffness: 80, mass: 0.8 },
  });

  const chip2Progress = spring({
    frame: frame - 52,
    fps,
    config: { damping: 20, stiffness: 80, mass: 0.8 },
  });

  const chip3Progress = spring({
    frame: frame - 64,
    fps,
    config: { damping: 20, stiffness: 80, mass: 0.8 },
  });

  const chips = [
    { label: "Markov Chain AI", color: colors.accentA, progress: chip1Progress },
    { label: "Predicts tomorrow", color: colors.success, progress: chip2Progress },
    { label: "What-if scenarios", color: "#6B9FE8", progress: chip3Progress },
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 80% 60% at 20% 50%, rgba(92,174,122,0.08) 0%, transparent 60%), ${colors.bg}`,
        fontFamily: FONT_FAMILY,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Phone on left */}
      <div
        style={{
          position: "absolute",
          left: 120,
          top: "50%",
          transform: `translateY(-50%) translateY(${interpolate(phoneProgress, [0, 1], [80, 0])}px)`,
          opacity: phoneProgress,
        }}
      >
        <PhoneMockup scale={0.82}>
          <PhoneScreen frame={frame} fps={fps} />
        </PhoneMockup>
      </div>

      {/* Right label */}
      <div
        style={{
          position: "absolute",
          right: 100,
          top: "50%",
          transform: `translateY(-50%) translateX(${interpolate(labelProgress, [0, 1], [40, 0])}px)`,
          opacity: labelProgress,
          maxWidth: 360,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: colors.success,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          AI Momentum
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
          Know your
          <br />
          <span style={{ color: colors.success }}>next move</span>
          <br />
          before you do
        </div>
        <div
          style={{
            fontSize: 17,
            fontWeight: 400,
            color: colors.textSecondary,
            lineHeight: 1.6,
            marginBottom: 28,
          }}
        >
          Markov chain models learn your
          <br />
          patterns and predict your success.
        </div>

        {/* Feature chips */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {chips.map((chip, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                opacity: chip.progress,
                transform: `translateX(${interpolate(chip.progress, [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: chip.color,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 500,
                  color: colors.textSecondary,
                }}
              >
                {chip.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
