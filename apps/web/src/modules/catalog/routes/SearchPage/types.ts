import type { AccountControls } from '~/features/session';
import type { PageFavorites } from '~/modules/catalog/features/favorites';


export interface SearchPageProps {
  isRestored: boolean;
  favorites: PageFavorites;
  account: AccountControls;
}
