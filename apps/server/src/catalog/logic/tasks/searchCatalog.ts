import { paginateShows } from '../helpers/paginateShows';
import type { SearchCatalogParams } from '../types/SearchCatalogParams';


export async function searchCatalog({
  criteria: { q, genre, page = 1 },
  searches,
  shows,
  api,
}: SearchCatalogParams) {
  const title = q.trim();
  const matches = await searches.get({
    key: 'title:' + title,
    load: async () => {
      const cards = await api.search(title);
      for (const card of cards) {
        shows.store({ key: 'id:' + card.id, value: card });
      }

      return cards;
    },
  });

  return paginateShows({ shows: matches, genre, page });
}
