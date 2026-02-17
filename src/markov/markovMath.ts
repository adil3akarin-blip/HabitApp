// ─── Markov Math (pure functions) ───────────────────────
// Transition counting, matrix estimation, forecasting
// ─────────────────────────────────────────────────────────

import {
  DEFAULT_ALPHA,
  HabitStrength,
  K,
  STATES,
  TransitionCounts,
  TransitionMatrix,
  indexToState,
  stateIndex,
} from "./types";

// ─── Empty structures ───────────────────────────────────

export function emptyCounts(): TransitionCounts {
  return Array.from({ length: K }, () => Array(K).fill(0));
}

export function emptyMatrix(): TransitionMatrix {
  // Uniform prior
  const p = 1 / K;
  return Array.from({ length: K }, () => Array(K).fill(p));
}

// ─── Strength state transitions (deterministic rules) ───

export function nextStrengthState(
  current: HabitStrength,
  did: boolean,
): HabitStrength {
  if (did) {
    switch (current) {
      case "cold":
        return "unstable";
      case "unstable":
        return "stable";
      case "stable":
        return "stable";
      case "identity":
        return "identity";
    }
  } else {
    switch (current) {
      case "cold":
        return "cold";
      case "unstable":
        return "cold";
      case "stable":
        return "unstable";
      case "identity":
        return "stable";
    }
  }
}

// ─── Update counts with a single transition ─────────────

export function addTransition(
  counts: TransitionCounts,
  from: HabitStrength,
  to: HabitStrength,
): TransitionCounts {
  const result = counts.map((row) => [...row]);
  result[stateIndex(from)][stateIndex(to)] += 1;
  return result;
}

// ─── Estimate matrix from counts (Laplace smoothing) ────

export function estimateMatrix(
  counts: TransitionCounts,
  alpha: number = DEFAULT_ALPHA,
): TransitionMatrix {
  const matrix: TransitionMatrix = [];
  for (let i = 0; i < K; i++) {
    const row: number[] = [];
    const rowSum = counts[i].reduce((a, b) => a + b, 0);
    const denom = rowSum + alpha * K;
    for (let j = 0; j < K; j++) {
      row.push((counts[i][j] + alpha) / denom);
    }
    matrix.push(row);
  }
  return matrix;
}

// ─── Matrix × vector multiplication ─────────────────────

export function matVecMul(matrix: TransitionMatrix, vec: number[]): number[] {
  const result = Array(K).fill(0);
  for (let j = 0; j < K; j++) {
    for (let i = 0; i < K; i++) {
      result[j] += vec[i] * matrix[i][j];
    }
  }
  return result;
}

// ─── Matrix × matrix multiplication ─────────────────────

export function matMul(
  a: TransitionMatrix,
  b: TransitionMatrix,
): TransitionMatrix {
  const result: TransitionMatrix = Array.from({ length: K }, () =>
    Array(K).fill(0),
  );
  for (let i = 0; i < K; i++) {
    for (let j = 0; j < K; j++) {
      for (let k = 0; k < K; k++) {
        result[i][j] += a[i][k] * b[k][j];
      }
    }
  }
  return result;
}

// ─── Matrix power (P^n) via repeated squaring ───────────

export function matPow(matrix: TransitionMatrix, n: number): TransitionMatrix {
  if (n <= 0) {
    // Identity matrix
    return Array.from({ length: K }, (_, i) =>
      Array.from({ length: K }, (_, j) => (i === j ? 1 : 0)),
    );
  }
  if (n === 1) return matrix.map((row) => [...row]);

  let result = matPow(matrix, Math.floor(n / 2));
  result = matMul(result, result);
  if (n % 2 === 1) {
    result = matMul(result, matrix);
  }
  return result;
}

// ─── Forecast: probability distribution after N steps ───

export function forecast(
  matrix: TransitionMatrix,
  currentState: HabitStrength,
  steps: number,
): number[] {
  const v0 = Array(K).fill(0);
  v0[stateIndex(currentState)] = 1;

  const pN = matPow(matrix, steps);
  return matVecMul(pN, v0);
}

// ─── Momentum = P(moving to stable or better | current) ─

export function computeMomentum(
  matrix: TransitionMatrix,
  currentState: HabitStrength,
): number {
  const dist = forecast(matrix, currentState, 1);
  // "positive" states: stable + identity
  const stableIdx = stateIndex("stable");
  const identityIdx = stateIndex("identity");
  return dist[stableIdx] + dist[identityIdx];
}

// ─── Risk = 1 - momentum ────────────────────────────────

export function computeRisk(
  matrix: TransitionMatrix,
  currentState: HabitStrength,
): number {
  return 1 - computeMomentum(matrix, currentState);
}

// ─── P(stable or identity) after N days ─────────────────

export function forecastStability(
  matrix: TransitionMatrix,
  currentState: HabitStrength,
  days: number,
): number {
  const dist = forecast(matrix, currentState, days);
  return dist[stateIndex("stable")] + dist[stateIndex("identity")];
}

// ─── Build full history of strength states from completions ─

export function buildStrengthHistory(
  sortedDates: string[],
  completionDatesSet: Set<string>,
): { states: HabitStrength[]; dates: string[] } {
  if (sortedDates.length === 0) return { states: [], dates: [] };

  const states: HabitStrength[] = [];
  let current: HabitStrength = "cold";

  for (const date of sortedDates) {
    const did = completionDatesSet.has(date);
    current = nextStrengthState(current, did);
    states.push(current);
  }

  return { states, dates: sortedDates };
}

// ─── Build counts from full history ─────────────────────

export function buildCountsFromHistory(
  states: HabitStrength[],
): TransitionCounts {
  const counts = emptyCounts();
  for (let i = 1; i < states.length; i++) {
    counts[stateIndex(states[i - 1])][stateIndex(states[i])] += 1;
  }
  return counts;
}

// ─── Compute all metrics for a habit ────────────────────

export function computeAllMetrics(
  matrix: TransitionMatrix,
  currentState: HabitStrength,
): {
  momentum: number;
  risk: number;
  forecast7d: number;
  forecast30d: number;
} {
  return {
    momentum: computeMomentum(matrix, currentState),
    risk: computeRisk(matrix, currentState),
    forecast7d: forecastStability(matrix, currentState, 7),
    forecast30d: forecastStability(matrix, currentState, 30),
  };
}

// ─── "What if" scenarios ────────────────────────────────

export function whatIfDo(
  matrix: TransitionMatrix,
  currentState: HabitStrength,
): number {
  const nextState = nextStrengthState(currentState, true);
  return computeMomentum(matrix, nextState);
}

export function whatIfSkip(
  matrix: TransitionMatrix,
  currentState: HabitStrength,
): number {
  const nextState = nextStrengthState(currentState, false);
  return computeMomentum(matrix, nextState);
}
