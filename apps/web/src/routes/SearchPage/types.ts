import type { AccountControls } from '~/domains/auth/features/session';
import type { PageFavorites } from '~/domains/catalog/features/favorites';


export interface SearchPageProps {
  isRestored: boolean;
  favorites: PageFavorites;
  account: AccountControls;
}
