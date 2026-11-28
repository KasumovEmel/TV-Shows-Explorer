import { CatalogCache } from './CatalogCache';
import { TvMazeClient } from './logic/api/TvMazeClient';
import { searchCatalog } from './logic/tasks/searchCatalog';
import type { SearchShowsParams, Show } from '../generated/routes.schemas';
import type { CatalogSource, ShowCatalogOptions } from './types';


export class ShowCatalog {
  private searches: CatalogCache<Show[]>;
  private shows: CatalogCache<Show>;
  private api: CatalogSource;

  constructor({ api = new TvMazeClient(), now = Date.now, storage = {} }: ShowCatalogOptions = {}) {
    this.api = api;

    this.searches = new CatalogCache({ entries: (storage.searches ??= {}), now });
    this.shows = new CatalogCache({ entries: (storage.shows ??= {}), now });
  }

  prune() {
    this.searches.prune();
    this.shows.prune();
  }

  byId(id: string) {
    return this.shows.get({ key: 'id:' + id, load: () => this.api.byId(id) });
  }

  search(criteria: SearchShowsParams) {
    return searchCatalog({ criteria, searches: this.searches, shows: this.shows, api: this.api });
  }
}
