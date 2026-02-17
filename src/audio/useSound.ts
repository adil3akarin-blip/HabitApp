import { useCallback } from 'react';
import type { SoundKey } from './soundMap';
import { useSoundStore } from '../store/sound.store';

export function useSound() {
  const play = useSoundStore((s) => s.play);
  return useCallback((key: SoundKey) => play(key), [play]);
}
