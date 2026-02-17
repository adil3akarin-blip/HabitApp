// ─── Markov Chain Types ─────────────────────────────────
// 4-state habit strength model + transition tracking
// ─────────────────────────────────────────────────────────

export type HabitStrength = "cold" | "unstable" | "stable" | "identity";

export const STATES: HabitStrength[] = ["cold", "unstable", "stable", "identity"];
export const K = STATES.length; // number of states

export type TransitionCounts = number[][]; // K×K matrix of counts
export type TransitionMatrix = number[][]; // K×K matrix of probabilities

export interface MarkovData {
  habitId: string;
  k: number;
  alpha: number;
  counts: TransitionCounts;
  matrix: TransitionMatrix;
  currentState: HabitStrength;
  updatedAt: number;
}

export interface MarkovMetrics {
  habitId: string;
  momentum: number; // P(done tomorrow | current state), 0..1
  risk: number; // 1 - momentum, 0..1
  currentState: HabitStrength;
  forecast7d: number; // P(stable or better in 7 days)
  forecast30d: number; // P(stable or better in 30 days)
}

export interface MarkovRow {
  habit_id: string;
  k: number;
  alpha: number;
  counts_json: string;
  matrix_json: string;
  current_state: string;
  updated_at: number;
}

export const DEFAULT_ALPHA = 1.0;

export function stateIndex(s: HabitStrength): number {
  return STATES.indexOf(s);
}

export function indexToState(i: number): HabitStrength {
  return STATES[i];
}
