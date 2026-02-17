import { Audio } from 'expo-av';
import { SOUND_FILES, type SoundKey } from './soundMap';

export interface SoundConfig {
  enabled: boolean;
  masterVolume: number;
  sfxVolume: number;
  respectsSilentMode: boolean;
  reduceSensory: boolean;
  minIntervalMs: number;
}

class SoundEngine {
  private sounds = new Map<SoundKey, Audio.Sound>();
  private lastPlayedAt = new Map<SoundKey, number>();
  private loaded = false;

  async init(config: SoundConfig): Promise<void> {
    if (this.loaded) return;

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: !config.respectsSilentMode,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });

    const effectiveVolume = config.masterVolume * config.sfxVolume;
    const keys = Object.keys(SOUND_FILES) as SoundKey[];
    await Promise.all(
      keys.map(async (key) => {
        try {
          const { sound } = await Audio.Sound.createAsync(SOUND_FILES[key], {
            volume: effectiveVolume,
            shouldPlay: false,
          });
          this.sounds.set(key, sound);
        } catch {
          // Asset missing or load failed — skip silently
        }
      }),
    );

    this.loaded = true;
  }

  async play(key: SoundKey, config: SoundConfig): Promise<void> {
    if (!config.enabled || !this.loaded) return;

    // Reduce sensory: suppress reward sounds
    if (config.reduceSensory && key.startsWith('reward')) return;

    const now = Date.now();
    const last = this.lastPlayedAt.get(key) ?? 0;
    if (now - last < config.minIntervalMs) return;

    const sound = this.sounds.get(key);
    if (!sound) return;

    this.lastPlayedAt.set(key, now);

    try {
      const effectiveVolume = config.masterVolume * config.sfxVolume;
      await sound.setVolumeAsync(effectiveVolume);
      await sound.setPositionAsync(0);
      await sound.playAsync();
    } catch {
      // Playback failed — non-critical
    }
  }

  async setVolume(masterVolume: number, sfxVolume: number): Promise<void> {
    if (!this.loaded) return;
    const clamped = Math.max(0, Math.min(1, masterVolume * sfxVolume));
    await Promise.all(
      Array.from(this.sounds.values()).map((s) =>
        s.setVolumeAsync(clamped).catch(() => {}),
      ),
    );
  }

  async unload(): Promise<void> {
    await Promise.all(
      Array.from(this.sounds.values()).map((s) =>
        s.unloadAsync().catch(() => {}),
      ),
    );
    this.sounds.clear();
    this.lastPlayedAt.clear();
    this.loaded = false;
  }
}

export const soundEngine = new SoundEngine();
