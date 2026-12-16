import type { AccountControls } from '~/domains/auth/features/session';
import type { PageFavorites } from '~/domains/catalog/features/favorites';


export interface FavoritesPageProps {
  favorites: PageFavorites;
  account: AccountControls;
}
