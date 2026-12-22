import type { Show } from '~/modules/catalog/types/Show';


export interface RemovingRow {
  show: Show;
  following: Set<string>;
}

export interface FavoriteRemovalParams {
  button: HTMLButtonElement;
  update: () => void;
}
