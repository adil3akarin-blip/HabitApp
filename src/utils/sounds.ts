import { Audio, AVPlaybackSource } from "expo-av";
import { hapticSuccess, hapticTap } from "./haptics";

export type SoundType = "complete" | "undo" | "milestone" | "tap";

// Sound file mappings - add actual sound files to assets/sounds/
// For now we'll use a lightweight approach with preloaded sounds
const SOUND_SOURCES: Record<SoundType, AVPlaybackSource | null> = {
  complete: require("../../assets/sounds/complete.mp3"),
  undo: null,
  milestone: require("../../assets/sounds/milestone.mp3"),
  tap: null,
};

class SoundManager {
  private sounds: Map<SoundType, Audio.Sound> = new Map();
  private isInitialized = false;
  private enabled = true;
  private volume = 0.4;

  async initialize() {
    if (this.isInitialized) return;

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: false,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
      this.isInitialized = true;
    } catch (error) {
      console.warn("SoundManager: Failed to initialize audio mode", error);
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  async play(type: SoundType) {
    if (!this.enabled) return;

    try {
      await this.initialize();

      // Check if we have a cached sound
      let sound = this.sounds.get(type);

      if (!sound) {
        const source = SOUND_SOURCES[type];
        if (source) {
          const { sound: newSound } = await Audio.Sound.createAsync(source, {
            volume: this.volume,
            shouldPlay: false,
          });
          sound = newSound;
          this.sounds.set(type, sound);
        }
      }

      if (sound) {
        await sound.setPositionAsync(0);
        await sound.setVolumeAsync(this.volume);
        await sound.playAsync();
      }
    } catch (error) {
      // Silently fail - sounds are non-critical
    }
  }

  async preloadAll() {
    await this.initialize();
    for (const type of Object.keys(SOUND_SOURCES) as SoundType[]) {
      const source = SOUND_SOURCES[type];
      if (source && !this.sounds.has(type)) {
        try {
          const { sound } = await Audio.Sound.createAsync(source, {
            volume: this.volume,
            shouldPlay: false,
          });
          this.sounds.set(type, sound);
        } catch (error) {
          // Ignore preload errors
        }
      }
    }
  }

  async cleanup() {
    for (const sound of this.sounds.values()) {
      try {
        await sound.unloadAsync();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.sounds.clear();
    this.isInitialized = false;
  }
}

export const soundManager = new SoundManager();

export async function playSound(type: SoundType) {
  return soundManager.play(type);
}

export function setSoundsEnabled(enabled: boolean) {
  soundManager.setEnabled(enabled);
}

export function areSoundsEnabled() {
  return soundManager.isEnabled();
}

// Combined haptic + sound feedback functions
export function feedbackComplete() {
  hapticSuccess();
  playSound("complete");
}

export function feedbackUndo() {
  hapticTap();
  playSound("undo");
}

export function feedbackMilestone() {
  hapticSuccess();
  playSound("milestone");
}

export function feedbackTap() {
  hapticTap();
  playSound("tap");
}
