import { useCardLayout } from '~/logic/hooks/useCardLayout';

import art from './posterArt.module.css';
import posters from './posters.module.css';
import classic from './styles.module.css';
import tiles from './tiles.module.css';


export function usePresenter(isPosterPriority: boolean) {
  const { isPoster } = useCardLayout();
  const layout = isPoster ? posters : classic;

  return {
    layout,
    isPoster,
    loading: isPosterPriority ? ('eager' as const) : ('lazy' as const),
    backdropPriority: isPosterPriority && isPoster ? ('high' as const) : undefined,
    imagePriority: isPosterPriority && !isPoster ? ('high' as const) : undefined,
    tile: isPoster ? posters.tile : tiles.tile,
    frame: isPoster ? art.poster : tiles.poster + ' ' + classic.poster,
  };
}
