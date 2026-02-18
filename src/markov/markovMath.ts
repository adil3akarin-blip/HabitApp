import {
  DEFAULT_ALPHA,
  EMPTY_COUNTS,
  MARKOV_STATES,
  MarkovState,
  MIN_TRANSITIONS_FOR_CONFIDENCE,
  RiskLevel,
  StabilityState,
  TransitionCounts,
  TransitionMatrix,
} from "./types";

// ─── Transition Counting ────────────────────────────────

export function buildTransitionCounts(
  states: MarkovState[],
): TransitionCounts {
  const counts: TransitionCounts = {
    DONE: { DONE: 0, MISS: 0 },
    MISS: { DONE: 0, MISS: 0 },
  };

  for (let i = 1; i < states.length; i++) {
    const from = states[i - 1];
    const to = states[i];
    counts[from][to]++;
  }

  return counts;
}

export function mergeCounts(
  a: TransitionCounts,
  b: TransitionCounts,
): TransitionCounts {
  return {
    DONE: {
      DONE: a.DONE.DONE + b.DONE.DONE,
      MISS: a.DONE.MISS + b.DONE.MISS,
    },
    MISS: {
      DONE: a.MISS.DONE + b.MISS.DONE,
      MISS: a.MISS.MISS + b.MISS.MISS,
    },
  };
}

export function totalTransitions(counts: TransitionCounts): number {
  let sum = 0;
  for (const from of MARKOV_STATES) {
    for (const to of MARKOV_STATES) {
      sum += counts[from][to];
    }
  }
  return sum;
}

// ─── Laplace-Smoothed Normalization ─────────────────────

export function laplaceNormalize(
  counts: TransitionCounts,
  alpha: number = DEFAULT_ALPHA,
): TransitionMatrix {
  const matrix: TransitionMatrix = {
    DONE: { DONE: 0, MISS: 0 },
    MISS: { DONE: 0, MISS: 0 },
  };

  const K = MARKOV_STATES.length;

  for (const from of MARKOV_STATES) {
    const rowSum = MARKOV_STATES.reduce(
      (acc, to) => acc + (counts[from][to] ?? 0),
      0,
    );
    const denom = rowSum + alpha * K;

    for (const to of MARKOV_STATES) {
      const c = counts[from][to] ?? 0;
      matrix[from][to] = (c + alpha) / denom;
    }
  }

  return matrix;
}

// ─── Probability Extraction ─────────────────────────────

export function pDoneTomorrow(
  matrix: TransitionMatrix,
  currentState: MarkovState,
): number {
  return matrix[currentState]["DONE"];
}

// ─── Momentum Score (0..100) ────────────────────────────
// Smooth mapping that avoids whiplash on a single miss.
// Floor at 15 so even worst case doesn't show "0%".

export function momentumScore(p: number): number {
  const clamped = Math.max(0, Math.min(1, p));
  return Math.round(100 * (0.15 + 0.85 * clamped));
}

// ─── Risk Level ─────────────────────────────────────────

export function riskLevelFromMomentum(momentum: number): RiskLevel {
  if (momentum <= 35) return "HIGH";
  if (momentum <= 55) return "MEDIUM";
  return "LOW";
}

// ─── Stability State (derived from momentum + recent pattern) ──

export function deriveStabilityState(
  momentum: number,
  recentDoneRate: number,
  totalTrans: number,
): StabilityState {
  if (totalTrans < MIN_TRANSITIONS_FOR_CONFIDENCE) return "COLD";
  if (momentum >= 85 && recentDoneRate >= 0.9) return "IDENTITY";
  if (momentum >= 60 && recentDoneRate >= 0.65) return "STABLE";
  if (momentum >= 35) return "UNSTABLE";
  return "COLD";
}

// ─── Recent Done Rate (last N days) ─────────────────────

export function recentDoneRate(
  states: MarkovState[],
  lastN: number = 14,
): number {
  const slice = states.slice(-lastN);
  if (slice.length === 0) return 0;
  const doneCount = slice.filter((s) => s === "DONE").length;
  return doneCount / slice.length;
}

// ─── N-Step Forecast ────────────────────────────────────
// Returns P(DONE) for each of the next N days.

export function forecast(
  matrix: TransitionMatrix,
  currentState: MarkovState,
  steps: number,
): number[] {
  const result: number[] = [];
  let pDone = currentState === "DONE" ? 1 : 0;
  let pMiss = currentState === "MISS" ? 1 : 0;

  for (let i = 0; i < steps; i++) {
    const nextDone =
      pDone * matrix.DONE.DONE + pMiss * matrix.MISS.DONE;
    const nextMiss =
      pDone * matrix.DONE.MISS + pMiss * matrix.MISS.MISS;
    pDone = nextDone;
    pMiss = nextMiss;
    result.push(pDone);
  }

  return result;
}

// ─── What-If Analysis ───────────────────────────────────
// "If you do it today, your tomorrow chance becomes X"

export function whatIfDo(matrix: TransitionMatrix): number {
  return matrix.DONE.DONE;
}

export function whatIfSkip(matrix: TransitionMatrix): number {
  return matrix.MISS.DONE;
}

// ─── Insight Copy Generation ────────────────────────────

export function stabilityLabel(state: StabilityState): string {
  switch (state) {
    case "IDENTITY":
      return "Strong";
    case "STABLE":
      return "Stable";
    case "UNSTABLE":
      return "Shaky";
    case "COLD":
      return "Building";
  }
}

export function riskCopy(risk: RiskLevel): string {
  switch (risk) {
    case "HIGH":
      return "At risk — even 30 seconds helps keep momentum";
    case "MEDIUM":
      return "Momentum dipping — stay consistent today";
    case "LOW":
      return "";
  }
}

export function insightCopy(
  matrix: TransitionMatrix,
  currentState: MarkovState,
  momentum: number,
): string {
  const ifDo = Math.round(whatIfDo(matrix) * 100);
  const ifSkip = Math.round(whatIfSkip(matrix) * 100);

  if (currentState === "DONE") {
    return `After completing, your next-day chance is ${ifDo}%`;
  }
  if (momentum < 40) {
    return `Doing it today raises tomorrow's chance to ${ifDo}%`;
  }
  return `Complete today to keep ${ifDo}% momentum`;
}
