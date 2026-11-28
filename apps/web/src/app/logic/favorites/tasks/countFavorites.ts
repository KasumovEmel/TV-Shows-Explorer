import { countFavorites as requestCount } from '@/api/generated/catalog';


export async function countFavorites(signal: AbortSignal) {
  return (await requestCount({ signal })).count;
}
