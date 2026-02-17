import { emptyCounts, emptyMatrix } from "../markov/markovMath";
import {
  DEFAULT_ALPHA,
  HabitStrength,
  K,
  MarkovData,
  MarkovRow,
  TransitionCounts,
  TransitionMatrix,
} from "../markov/types";
import { queryAsync, runAsync } from "./sqlite";

function rowToMarkovData(row: MarkovRow): MarkovData {
  return {
    habitId: row.habit_id,
    k: row.k,
    alpha: row.alpha,
    counts: JSON.parse(row.counts_json) as TransitionCounts,
    matrix: JSON.parse(row.matrix_json) as TransitionMatrix,
    currentState: row.current_state as HabitStrength,
    updatedAt: row.updated_at,
  };
}

export async function getMarkovData(
  habitId: string,
): Promise<MarkovData | null> {
  const rows = await queryAsync<MarkovRow>(
    `SELECT * FROM habit_markov WHERE habit_id = ?`,
    [habitId],
  );
  return rows.length > 0 ? rowToMarkovData(rows[0]) : null;
}

export async function upsertMarkovData(data: MarkovData): Promise<void> {
  await runAsync(
    `INSERT INTO habit_markov (habit_id, k, alpha, counts_json, matrix_json, current_state, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(habit_id) DO UPDATE SET
       k = excluded.k,
       alpha = excluded.alpha,
       counts_json = excluded.counts_json,
       matrix_json = excluded.matrix_json,
       current_state = excluded.current_state,
       updated_at = excluded.updated_at`,
    [
      data.habitId,
      data.k,
      data.alpha,
      JSON.stringify(data.counts),
      JSON.stringify(data.matrix),
      data.currentState,
      data.updatedAt,
    ],
  );
}

export async function deleteMarkovData(habitId: string): Promise<void> {
  await runAsync(`DELETE FROM habit_markov WHERE habit_id = ?`, [habitId]);
}

export async function getAllMarkovData(): Promise<MarkovData[]> {
  const rows = await queryAsync<MarkovRow>(`SELECT * FROM habit_markov`);
  return rows.map(rowToMarkovData);
}

export function createDefaultMarkovData(habitId: string): MarkovData {
  return {
    habitId,
    k: K,
    alpha: DEFAULT_ALPHA,
    counts: emptyCounts(),
    matrix: emptyMatrix(),
    currentState: "cold",
    updatedAt: Date.now(),
  };
}
