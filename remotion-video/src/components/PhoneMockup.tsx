import React from "react";
import { colors } from "../tokens";

interface PhoneMockupProps {
  children: React.ReactNode;
  scale?: number;
  opacity?: number;
}

export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  children,
  scale = 1,
  opacity = 1,
}) => {
  const W = 390;
  const H = 844;
  const BORDER = 12;
  const RADIUS = 52;

  return (
    <div
      style={{
        width: W * scale,
        height: H * scale,
        opacity,
        position: "relative",
        transform: `scale(${scale})`,
        transformOrigin: "top center",
      }}
    >
      {/* Outer shell */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: RADIUS,
          background: "linear-gradient(160deg, #2A2724 0%, #1A1815 60%, #111009 100%)",
          boxShadow:
            "0 0 0 1px rgba(245,240,232,0.18), 0 40px 120px rgba(0,0,0,0.8), 0 8px 32px rgba(0,0,0,0.6)",
        }}
      />
      {/* Screen area */}
      <div
        style={{
          position: "absolute",
          top: BORDER,
          left: BORDER,
          right: BORDER,
          bottom: BORDER,
          borderRadius: RADIUS - BORDER / 2,
          background: colors.bg,
          overflow: "hidden",
        }}
      >
        {/* Dynamic Island */}
        <div
          style={{
            position: "absolute",
            top: 14,
            left: "50%",
            transform: "translateX(-50%)",
            width: 120,
            height: 34,
            borderRadius: 20,
            background: "#000",
            zIndex: 100,
          }}
        />
        {/* Content */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
          }}
        >
          {children}
        </div>
      </div>
      {/* Side buttons */}
      <div
        style={{
          position: "absolute",
          left: -3,
          top: 120,
          width: 3,
          height: 32,
          borderRadius: "2px 0 0 2px",
          background: "#2A2724",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -3,
          top: 170,
          width: 3,
          height: 64,
          borderRadius: "2px 0 0 2px",
          background: "#2A2724",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -3,
          top: 248,
          width: 3,
          height: 64,
          borderRadius: "2px 0 0 2px",
          background: "#2A2724",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -3,
          top: 160,
          width: 3,
          height: 80,
          borderRadius: "0 2px 2px 0",
          background: "#2A2724",
        }}
      />
    </div>
  );
};
