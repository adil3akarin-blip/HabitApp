import { subDays } from "date-fns";
import * as completionsRepo from "../db/completionsRepo";
import * as markovRepo from "../db/markovRepo";
import { toISODate, todayISO } from "../domain/dates";
import {
  buildTransitionCounts,
  deriveStabilityState,
  laplaceNormalize,
  momentumScore,
  pDoneTomorrow,
  recentDoneRate,
  riskLevelFromMomentum,
  totalTransitions,
} from "./markovMath";
import {
  DEFAULT_ALPHA,
  DEFAULT_WINDOW_DAYS,
  EMPTY_COUNTS,
  MarkovParamsRow,
  MarkovSnapshot,
  MarkovState,
  TransitionMatrix
} from "./types";

// ─── Build day-by-day state sequence from completions ───

function buildStateSequence(
  completionDates: Set<string>,
  startISO: string,
  endISO: string,
): MarkovState[] {
  const states: MarkovState[] = [];
  const start = new Date(startISO);
  const end = new Date(endISO);
  const current = new Date(start);

  while (current <= end) {
    const dateStr = toISODate(current);
    states.push(completionDates.has(dateStr) ? "DONE" : "MISS");
    current.setDate(current.getDate() + 1);
  }

  return states;
}

// ─── Full recompute for a single habit ──────────────────

export async function recomputeHabitMarkov(
  habitId: string,
  windowDays: number = DEFAULT_WINDOW_DAYS,
): Promise<MarkovSnapshot> {
  const today = todayISO();
  const startISO = toISODate(subDays(new Date(), windowDays));

  const completions = await completionsRepo.listInRange(
    habitId,
    startISO,
    today,
  );
  const completionDates = new Set(completions.map((c) => c.date));

  const states = buildStateSequence(completionDates, startISO, today);
  const counts = buildTransitionCounts(states);
  const total = totalTransitions(counts);
  const matrix = laplaceNormalize(counts, DEFAULT_ALPHA);

  const currentState: MarkovState = states.length > 0
    ? states[states.length - 1]
    : "MISS";

  const pTomorrow = pDoneTomorrow(matrix, currentState);
  const momentum = momentumScore(pTomorrow);
  const risk = riskLevelFromMomentum(momentum);
  const doneRate = recentDoneRate(states, 14);
  const stability = deriveStabilityState(momentum, doneRate, total);

  // Persist
  await markovRepo.saveCounts(habitId, counts);
  await markovRepo.saveParams(
    habitId,
    currentState,
    pTomorrow,
    momentum,
    risk,
    stability,
    matrix,
    total,
  );

  return {
    habitId,
    currentState,
    pDoneTomorrow: pTomorrow,
    momentum,
    riskLevel: risk,
    stabilityState: stability,
    matrix,
    totalTransitions: total,
    updatedAt: Date.now(),
  };
}

// ─── Get cached snapshot (fast, no recompute) ───────────

export async function getHabitMarkovSnapshot(
  habitId: string,
): Promise<MarkovSnapshot | null> {
  const row = await markovRepo.getParams(habitId);
  if (!row) return null;
  return rowToSnapshot(row);
}

// ─── Get all cached snapshots ───────────────────────────

export async function getAllSnapshots(): Promise<
  Record<string, MarkovSnapshot>
> {
  const rows = await markovRepo.getAllParams();
  const result: Record<string, MarkovSnapshot> = {};
  for (const row of rows) {
    result[row.habitId] = rowToSnapshot(row);
  }
  return result;
}

// ─── Recompute all habits ───────────────────────────────

export async function recomputeAllHabits(
  habitIds: string[],
  windowDays: number = DEFAULT_WINDOW_DAYS,
): Promise<Record<string, MarkovSnapshot>> {
  const result: Record<string, MarkovSnapshot> = {};
  for (const id of habitIds) {
    result[id] = await recomputeHabitMarkov(id, windowDays);
  }
  return result;
}

// ─── Delete Markov data for a habit ─────────────────────

export async function deleteHabitMarkov(habitId: string): Promise<void> {
  await markovRepo.deleteForHabit(habitId);
}

// ─── Helper ─────────────────────────────────────────────

function rowToSnapshot(row: MarkovParamsRow): MarkovSnapshot {
  let matrix: TransitionMatrix;
  try {
    matrix = JSON.parse(row.matrixJson);
  } catch {
    matrix = laplaceNormalize(EMPTY_COUNTS);
  }

  return {
    habitId: row.habitId,
    currentState: row.currentState as MarkovState,
    pDoneTomorrow: row.pDoneTomorrow,
    momentum: row.momentum,
    riskLevel: row.riskLevel as MarkovSnapshot["riskLevel"],
    stabilityState: row.stabilityState as MarkovSnapshot["stabilityState"],
    matrix,
    totalTransitions: row.totalTransitions,
    updatedAt: row.updatedAt,
  };
}
