import type { ToggleCardLayoutOptions } from '../types/CardLayout';


export function toggleCardLayout({ isCurrentPoster, isServerPoster }: ToggleCardLayoutOptions) {
  const isNextPoster = !(isCurrentPoster ?? isServerPoster);

  return isNextPoster === isServerPoster ? null : isNextPoster;
}
