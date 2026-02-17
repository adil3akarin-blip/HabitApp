export type SoundKey =
  | 'tap'
  | 'toggle.on'
  | 'toggle.off'
  | 'success'
  | 'error'
  | 'reward.streak'
  | 'nav.pop';

export const SOUND_FILES: Record<SoundKey, number> = {
  'tap': require('../../assets/sounds/tap.mp3'),
  'toggle.on': require('../../assets/sounds/toggle.mp3'),
  'toggle.off': require('../../assets/sounds/tap.mp3'),
  'success': require('../../assets/sounds/success.mp3'),
  'error': require('../../assets/sounds/error.mp3'),
  'reward.streak': require('../../assets/sounds/confirm-notification.mp3'),
  'nav.pop': require('../../assets/sounds/tap.mp3'),
};
