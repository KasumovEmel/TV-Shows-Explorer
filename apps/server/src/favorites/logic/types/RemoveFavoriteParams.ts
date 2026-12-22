import type { ConfirmedAnalyticsRecorder } from '../../../analytics';
import type { FavoritesStore } from '../../FavoritesStore';
import type { FavoriteKey } from '../../types';


export interface RemoveFavoriteParams extends FavoriteKey {
  store: Pick<FavoritesStore, 'remove'>;
  record: ConfirmedAnalyticsRecorder;
}
