import { MarkovSnapshot, RiskLevel, StabilityState } from "./types";
import {
  insightCopy,
  riskCopy,
  stabilityLabel,
  whatIfDo,
  whatIfSkip,
} from "./markovMath";

// ─── Selectors for UI consumption ───────────────────────

export function selectMomentumDisplay(snapshot: MarkovSnapshot | null): {
  momentum: number;
  label: string;
  color: string;
} {
  if (!snapshot) {
    return { momentum: 50, label: "Building", color: "#A8A196" };
  }

  return {
    momentum: snapshot.momentum,
    label: stabilityLabel(snapshot.stabilityState),
    color: stabilityColor(snapshot.stabilityState),
  };
}

export function selectRiskDisplay(snapshot: MarkovSnapshot | null): {
  level: RiskLevel;
  copy: string;
  show: boolean;
} {
  if (!snapshot) {
    return { level: "LOW", copy: "", show: false };
  }

  const copy = riskCopy(snapshot.riskLevel);
  return {
    level: snapshot.riskLevel,
    copy,
    show: snapshot.riskLevel !== "LOW",
  };
}

export function selectInsightDisplay(snapshot: MarkovSnapshot | null): {
  insightText: string;
  ifDoChance: number;
  ifSkipChance: number;
  tomorrowChance: number;
} {
  if (!snapshot) {
    return {
      insightText: "Complete a few days to see your momentum pattern",
      ifDoChance: 50,
      ifSkipChance: 50,
      tomorrowChance: 50,
    };
  }

  return {
    insightText: insightCopy(
      snapshot.matrix,
      snapshot.currentState,
      snapshot.momentum,
    ),
    ifDoChance: Math.round(whatIfDo(snapshot.matrix) * 100),
    ifSkipChance: Math.round(whatIfSkip(snapshot.matrix) * 100),
    tomorrowChance: Math.round(snapshot.pDoneTomorrow * 100),
  };
}

// ─── Helpers ────────────────────────────────────────────

function stabilityColor(state: StabilityState): string {
  switch (state) {
    case "IDENTITY":
      return "#5CAE7A";
    case "STABLE":
      return "#5CAE7A";
    case "UNSTABLE":
      return "#E8A838";
    case "COLD":
      return "#A8A196";
  }
}
