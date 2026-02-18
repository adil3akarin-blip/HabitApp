import {
  EMPTY_COUNTS,
  MARKOV_STATES,
  MarkovCountsRow,
  MarkovParamsRow,
  MarkovState,
  TransitionCounts,
  TransitionMatrix,
} from "../markov/types";
import { execAsync, queryAsync, runAsync } from "./sqlite";

// ─── Read Counts ────────────────────────────────────────

export async function getCounts(
  habitId: string,
): Promise<TransitionCounts> {
  const rows = await queryAsync<MarkovCountsRow>(
    `SELECT * FROM markov_counts WHERE habitId = ?`,
    [habitId],
  );

  const counts: TransitionCounts = {
    DONE: { DONE: 0, MISS: 0 },
    MISS: { DONE: 0, MISS: 0 },
  };

  for (const row of rows) {
    const from = row.fromState as MarkovState;
    const to = row.toState as MarkovState;
    if (counts[from] && counts[from][to] !== undefined) {
      counts[from][to] = row.count;
    }
  }

  return counts;
}

// ─── Write Counts ───────────────────────────────────────

export async function saveCounts(
  habitId: string,
  counts: TransitionCounts,
): Promise<void> {
  const now = Date.now();
  for (const from of MARKOV_STATES) {
    for (const to of MARKOV_STATES) {
      await runAsync(
        `INSERT INTO markov_counts (habitId, fromState, toState, count, updatedAt)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(habitId, fromState, toState)
         DO UPDATE SET count = excluded.count, updatedAt = excluded.updatedAt`,
        [habitId, from, to, counts[from][to], now],
      );
    }
  }
}

// ─── Read Cached Params ─────────────────────────────────

export async function getParams(
  habitId: string,
): Promise<MarkovParamsRow | null> {
  const rows = await queryAsync<MarkovParamsRow>(
    `SELECT * FROM markov_params WHERE habitId = ?`,
    [habitId],
  );
  return rows[0] ?? null;
}

// ─── Write Cached Params ────────────────────────────────

export async function saveParams(
  habitId: string,
  currentState: MarkovState,
  pDoneTomorrow: number,
  momentum: number,
  riskLevel: string,
  stabilityState: string,
  matrix: TransitionMatrix,
  totalTransitions: number,
): Promise<void> {
  const now = Date.now();
  const matrixJson = JSON.stringify(matrix);

  await runAsync(
    `INSERT INTO markov_params (habitId, currentState, pDoneTomorrow, momentum, riskLevel, stabilityState, matrixJson, totalTransitions, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(habitId)
     DO UPDATE SET
       currentState = excluded.currentState,
       pDoneTomorrow = excluded.pDoneTomorrow,
       momentum = excluded.momentum,
       riskLevel = excluded.riskLevel,
       stabilityState = excluded.stabilityState,
       matrixJson = excluded.matrixJson,
       totalTransitions = excluded.totalTransitions,
       updatedAt = excluded.updatedAt`,
    [habitId, currentState, pDoneTomorrow, momentum, riskLevel, stabilityState, matrixJson, totalTransitions, now],
  );
}

// ─── Delete (when habit is deleted) ─────────────────────

export async function deleteForHabit(habitId: string): Promise<void> {
  await runAsync(`DELETE FROM markov_counts WHERE habitId = ?`, [habitId]);
  await runAsync(`DELETE FROM markov_params WHERE habitId = ?`, [habitId]);
}

// ─── Bulk read params for all habits ────────────────────

export async function getAllParams(): Promise<MarkovParamsRow[]> {
  return queryAsync<MarkovParamsRow>(`SELECT * FROM markov_params`);
}
