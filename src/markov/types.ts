// ─── Markov Chain Types ─────────────────────────────────
// 2-state model (DONE/MISS) with derived stability states
// ─────────────────────────────────────────────────────────

export type MarkovState = "DONE" | "MISS";

export const MARKOV_STATES: MarkovState[] = ["DONE", "MISS"];

export type TransitionCounts = Record<MarkovState, Record<MarkovState, number>>;
export type TransitionMatrix = Record<MarkovState, Record<MarkovState, number>>;

export type StabilityState = "COLD" | "UNSTABLE" | "STABLE" | "IDENTITY";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export interface MarkovSnapshot {
  habitId: string;
  currentState: MarkovState;
  pDoneTomorrow: number;
  momentum: number;
  riskLevel: RiskLevel;
  stabilityState: StabilityState;
  matrix: TransitionMatrix;
  totalTransitions: number;
  updatedAt: number;
}

export interface MarkovCountsRow {
  habitId: string;
  fromState: MarkovState;
  toState: MarkovState;
  count: number;
  updatedAt: number;
}

export interface MarkovParamsRow {
  habitId: string;
  currentState: string;
  pDoneTomorrow: number;
  momentum: number;
  riskLevel: string;
  stabilityState: string;
  matrixJson: string;
  totalTransitions: number;
  updatedAt: number;
}

export const EMPTY_COUNTS: TransitionCounts = {
  DONE: { DONE: 0, MISS: 0 },
  MISS: { DONE: 0, MISS: 0 },
};

export const DEFAULT_ALPHA = 1;
export const DEFAULT_WINDOW_DAYS = 90;
export const MIN_TRANSITIONS_FOR_CONFIDENCE = 7;
