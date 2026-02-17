import { create } from "zustand";
import * as markovRepo from "../db/markovRepo";
import * as markovService from "../markov/markovService";
import { MarkovMetrics } from "../markov/types";

interface MarkovState {
  metricsByHabitId: Record<string, MarkovMetrics>;
  isLoading: boolean;

  loadAll: (habitIds: string[]) => Promise<void>;
  onCheckIn: (habitId: string, did: boolean) => Promise<void>;
  rebuild: (habitId: string) => Promise<void>;
  rebuildAll: (habitIds: string[]) => Promise<void>;
  removeHabit: (habitId: string) => Promise<void>;
}

export const useMarkovStore = create<MarkovState>((set, get) => ({
  metricsByHabitId: {},
  isLoading: false,

  loadAll: async (habitIds: string[]) => {
    set({ isLoading: true });
    try {
      const result: Record<string, MarkovMetrics> = {};

      for (const habitId of habitIds) {
        const existing = await markovRepo.getMarkovData(habitId);
        if (existing) {
          result[habitId] = await markovService.loadMarkovMetrics(habitId);
        } else {
          // First load — rebuild from completion history
          result[habitId] = await markovService.rebuildMarkov(habitId);
        }
      }

      set({ metricsByHabitId: result });
    } finally {
      set({ isLoading: false });
    }
  },

  onCheckIn: async (habitId: string, did: boolean) => {
    try {
      const metrics = await markovService.updateMarkovOnCheckIn(habitId, did);
      set((state) => ({
        metricsByHabitId: {
          ...state.metricsByHabitId,
          [habitId]: metrics,
        },
      }));
    } catch (e) {
      console.warn("Markov update failed:", e);
    }
  },

  rebuild: async (habitId: string) => {
    try {
      const metrics = await markovService.rebuildMarkov(habitId);
      set((state) => ({
        metricsByHabitId: {
          ...state.metricsByHabitId,
          [habitId]: metrics,
        },
      }));
    } catch (e) {
      console.warn("Markov rebuild failed:", e);
    }
  },

  rebuildAll: async (habitIds: string[]) => {
    set({ isLoading: true });
    try {
      const metrics = await markovService.rebuildAllMarkov(habitIds);
      set({ metricsByHabitId: metrics });
    } finally {
      set({ isLoading: false });
    }
  },

  removeHabit: async (habitId: string) => {
    try {
      await markovService.deleteMarkov(habitId);
      set((state) => {
        const newMetrics = { ...state.metricsByHabitId };
        delete newMetrics[habitId];
        return { metricsByHabitId: newMetrics };
      });
    } catch (e) {
      console.warn("Markov delete failed:", e);
    }
  },
}));
