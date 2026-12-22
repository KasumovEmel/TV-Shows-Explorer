import type { AccountControls } from '~/features/session';
import type { PageFavorites } from '~/modules/catalog/features/favorites';


export interface FavoritesPageProps {
  favorites: PageFavorites;
  account: AccountControls;
}
