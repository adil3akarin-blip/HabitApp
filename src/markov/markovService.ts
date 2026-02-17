// ─── Markov Service ─────────────────────────────────────
// Orchestrates: load from DB → compute → save back
// Called on check-in, toggle, delete, and initial load
// ─────────────────────────────────────────────────────────

import { eachDayOfInterval } from "date-fns";
import * as completionsRepo from "../db/completionsRepo";
import * as markovRepo from "../db/markovRepo";
import { toISODate } from "../domain/dates";
import {
  addTransition,
  buildCountsFromHistory,
  buildStrengthHistory,
  computeAllMetrics,
  emptyMatrix,
  estimateMatrix,
  nextStrengthState
} from "./markovMath";
import {
  DEFAULT_ALPHA,
  HabitStrength,
  K,
  MarkovData,
  MarkovMetrics,
} from "./types";

// ─── Full rebuild from completion history ───────────────

export async function rebuildMarkov(habitId: string): Promise<MarkovMetrics> {
  const completions = await completionsRepo.listAllForHabit(habitId);
  const completionDatesSet = new Set(completions.map((c) => c.date));

  // Build day-by-day timeline from first completion to today
  let sortedDates: string[] = [];
  if (completions.length > 0) {
    const firstDate = new Date(completions[0].date);
    const today = new Date();
    const allDays = eachDayOfInterval({ start: firstDate, end: today });
    sortedDates = allDays.map((d) => toISODate(d));
  }

  const { states } = buildStrengthHistory(sortedDates, completionDatesSet);
  const counts = buildCountsFromHistory(states);
  const matrix = estimateMatrix(counts, DEFAULT_ALPHA);
  const currentState: HabitStrength =
    states.length > 0 ? states[states.length - 1] : "cold";

  const data: MarkovData = {
    habitId,
    k: K,
    alpha: DEFAULT_ALPHA,
    counts,
    matrix,
    currentState,
    updatedAt: Date.now(),
  };

  await markovRepo.upsertMarkovData(data);

  const metrics = computeAllMetrics(matrix, currentState);
  return {
    habitId,
    currentState,
    ...metrics,
  };
}

// ─── Incremental update (single check-in or toggle) ────

export async function updateMarkovOnCheckIn(
  habitId: string,
  did: boolean,
): Promise<MarkovMetrics> {
  let data = await markovRepo.getMarkovData(habitId);

  if (!data) {
    // First time — full rebuild
    return rebuildMarkov(habitId);
  }

  const prevState = data.currentState;
  const newState = nextStrengthState(prevState, did);
  const newCounts = addTransition(data.counts, prevState, newState);
  const newMatrix = estimateMatrix(newCounts, data.alpha);

  const updated: MarkovData = {
    ...data,
    counts: newCounts,
    matrix: newMatrix,
    currentState: newState,
    updatedAt: Date.now(),
  };

  await markovRepo.upsertMarkovData(updated);

  const metrics = computeAllMetrics(newMatrix, newState);
  return {
    habitId,
    currentState: newState,
    ...metrics,
  };
}

// ─── Load metrics for a single habit (no recalc) ───────

export async function loadMarkovMetrics(
  habitId: string,
): Promise<MarkovMetrics> {
  const data = await markovRepo.getMarkovData(habitId);

  if (!data) {
    // No data yet — return cold defaults
    const matrix = emptyMatrix();
    const metrics = computeAllMetrics(matrix, "cold");
    return {
      habitId,
      currentState: "cold",
      ...metrics,
    };
  }

  const metrics = computeAllMetrics(data.matrix, data.currentState);
  return {
    habitId,
    currentState: data.currentState,
    ...metrics,
  };
}

// ─── Load metrics for all habits ────────────────────────

export async function loadAllMarkovMetrics(
  habitIds: string[],
): Promise<Record<string, MarkovMetrics>> {
  const result: Record<string, MarkovMetrics> = {};

  for (const habitId of habitIds) {
    result[habitId] = await loadMarkovMetrics(habitId);
  }

  return result;
}

// ─── Rebuild all habits (e.g. after import) ─────────────

export async function rebuildAllMarkov(
  habitIds: string[],
): Promise<Record<string, MarkovMetrics>> {
  const result: Record<string, MarkovMetrics> = {};

  for (const habitId of habitIds) {
    result[habitId] = await rebuildMarkov(habitId);
  }

  return result;
}

// ─── Delete markov data for a habit ─────────────────────

export async function deleteMarkov(habitId: string): Promise<void> {
  await markovRepo.deleteMarkovData(habitId);
}
