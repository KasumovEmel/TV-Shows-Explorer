import type { Show } from '~/domains/catalog/types/Show';


export interface RemovingRow {
  show: Show;
  following: Set<string>;
}

export interface FavoriteRemovalParams {
  button: HTMLButtonElement;
  update: () => void;
}
