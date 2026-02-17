import { create } from 'zustand';
import { soundEngine, type SoundConfig } from '../audio/soundEngine';
import type { SoundKey } from '../audio/soundMap';

interface SoundState {
  enabled: boolean;
  masterVolume: number;
  sfxVolume: number;
  respectsSilentMode: boolean;
  reduceSensory: boolean;
  minIntervalMs: number;
  isReady: boolean;

  init: () => Promise<void>;
  play: (key: SoundKey) => void;
  setEnabled: (v: boolean) => void;
  setMasterVolume: (v: number) => void;
  setSfxVolume: (v: number) => void;
  setReduceSensory: (v: boolean) => void;
  setRespectsSilentMode: (v: boolean) => Promise<void>;
  unload: () => Promise<void>;
}

function getConfig(state: Pick<SoundState, 'enabled' | 'masterVolume' | 'sfxVolume' | 'respectsSilentMode' | 'reduceSensory' | 'minIntervalMs'>): SoundConfig {
  return {
    enabled: state.enabled,
    masterVolume: state.masterVolume,
    sfxVolume: state.sfxVolume,
    respectsSilentMode: state.respectsSilentMode,
    reduceSensory: state.reduceSensory,
    minIntervalMs: state.minIntervalMs,
  };
}

export const useSoundStore = create<SoundState>((set, get) => ({
  enabled: true,
  masterVolume: 1,
  sfxVolume: 0.35,
  respectsSilentMode: true,
  reduceSensory: false,
  minIntervalMs: 45,
  isReady: false,

  init: async () => {
    const state = get();
    if (state.isReady) return;
    try {
      await soundEngine.init(getConfig(state));
      set({ isReady: true });
    } catch {
      // Init failed — sounds will be unavailable
    }
  },

  play: (key: SoundKey) => {
    const state = get();
    if (!state.isReady) return;
    soundEngine.play(key, getConfig(state));
  },

  setEnabled: (v: boolean) => {
    set({ enabled: v });
  },

  setMasterVolume: (v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    set({ masterVolume: clamped });
    const state = get();
    if (state.isReady) {
      soundEngine.setVolume(clamped, state.sfxVolume);
    }
  },

  setSfxVolume: (v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    set({ sfxVolume: clamped });
    const state = get();
    if (state.isReady) {
      soundEngine.setVolume(state.masterVolume, clamped);
    }
  },

  setReduceSensory: (v: boolean) => {
    set({ reduceSensory: v });
  },

  setRespectsSilentMode: async (v: boolean) => {
    set({ respectsSilentMode: v });
    const state = get();
    if (state.isReady) {
      await soundEngine.unload();
      set({ isReady: false });
      await soundEngine.init(getConfig({ ...state, respectsSilentMode: v }));
      set({ isReady: true });
    }
  },

  unload: async () => {
    await soundEngine.unload();
    set({ isReady: false });
  },
}));
