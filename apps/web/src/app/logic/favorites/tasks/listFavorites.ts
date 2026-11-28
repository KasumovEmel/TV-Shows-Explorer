import { listFavorites as requestFavorites } from '@/api/generated/catalog';
import type { ListFavoritesParams } from '../types/FavoriteOperations';


export async function listFavorites({ signal, request = requestFavorites }: ListFavoritesParams) {
  return (await request({ signal })).items;
}
