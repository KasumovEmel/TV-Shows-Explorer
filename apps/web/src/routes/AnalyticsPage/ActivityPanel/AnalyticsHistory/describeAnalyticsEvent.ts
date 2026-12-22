import { EVENTS } from '~/lib/analytics';
import type { DescribeAnalyticsEventOptions } from './logic/types/DescribeAnalyticsEventOptions';


export function describeAnalyticsEvent({ event, t }: DescribeAnalyticsEventOptions) {
  switch (event.type) {
    case EVENTS.appOpened:
      return t('analytics.event.appOpened');
    case EVENTS.pageLeft:
      return t('analytics.event.pageLeft', {
        screen: t(`analytics.event.leftScreen.${event.params.screen}`),
        seconds: Math.floor(event.params.sessionDurationMs / 1000),
      });
    case EVENTS.homeClicked:
      return t('analytics.event.homeClicked');
    case EVENTS.favoritesClicked:
      return t('analytics.event.favoritesClicked');
    case EVENTS.headerMenuClicked:
      return t(`analytics.event.menu.${event.params.isOpen ? 'opened' : 'closed'}`);
    case EVENTS.paginationClicked:
      return t('analytics.event.paginationClicked', { page: event.params.page });
    case EVENTS.genreFilterClicked: {
      const { genre } = event.params;
      if (genre === 'all' || genre === 'other') {
        return t(`analytics.event.genreClick.${genre}`);
      }

      return t('analytics.event.genreClick.selected', { genre: t(`genres.${genre}`) });
    }
    case 'page_viewed':
      return t(`analytics.event.screen.${event.params.screen}`);
    case 'field_edited':
      return t(`analytics.event.field.${event.params.field}`);
    case 'search_started':
      return t(`analytics.event.search.${event.params.method}`);
    case 'search_retried':
      return t(`analytics.event.retry.${event.params.area}`);
    case 'genre_changed': {
      const { genre } = event.params;
      if (genre === 'all' || genre === 'other') {
        return t(`analytics.event.genre.${genre}`);
      }

      return t('analytics.event.genre.selected', { genre: t(`genres.${genre}`) });
    }
    case 'page_opened':
      return t(`analytics.event.page.${event.params.method}`, { page: event.params.page });
    case 'favorite_clicked':
      return t(`analytics.event.favoriteClick.${event.params.action}`, {
        showId: event.params.showId,
      });
    case 'favorite_changed':
      return t(`analytics.event.favoriteChange.${event.params.action}`, {
        showId: event.params.showId,
      });
    case 'language_changed':
      return t(`analytics.event.language.${event.params.language}`);
    case 'theme_changed':
      return t(`analytics.event.theme.${event.params.mode}`);
    case 'card_layout_changed':
      return t(`analytics.event.layout.${event.params.layout}`);
    case 'analytics_history_selected':
      return t(`analytics.event.history.${event.params.group}`);
    case 'analytics_page_requested':
      return t(`analytics.event.more.${event.params.area}`);
    case 'catalog_source_opened':
      return t('analytics.event.source');
    case 'search_cleared':
      return t('analytics.event.clear');
    case 'login_succeeded':
      return t('analytics.event.login');
    case 'logout_succeeded':
      return t('analytics.event.logout');
  }
}
