import { useLayoutEffect, useRef, useState } from 'react';

import { useMorePages } from './logic/hooks/useMorePages';
import { usePageScroll } from './logic/hooks/usePageScroll';
import { usePageViewport } from './logic/hooks/usePageViewport';
import { isAnalyticsSearchVisible } from '~/features/tracking';
import { EVENTS, useTrackAnalytics } from '~/lib/analytics';
import { useTranslation } from '~/lib/localization';
import type { PageJump } from './PageNav';
import type { ShowListProps } from './types';


export function usePresenter(props: ShowListProps) {
  const { t } = useTranslation();
  const { track } = useTrackAnalytics();
  const { isLoading } = props;
  const { groups: pageCards, total, pages, open, isFailed, retry } = useMorePages(props);
  const [current, setCurrent] = useState(1);
  const list = useRef<HTMLDivElement>(null),
    bar = useRef<HTMLDivElement>(null);
  const pendingJump = useRef<PageJump | null>(null);
  const pendingScroll = useRef<number | null>(null);
  const shown = pageCards.reduce((sum, group) => sum + group.items.length, 0);
  const visible = pageCards.length;
  const groups = pageCards.map(({ items: cards }, i) => ({
    page: i + 1,
    id: 'page-' + (i + 1),
    label: t('catalog.page', { page: i + 1 }),
    cards,
  }));

  function jump({ page, isKeyboardNavigation }: PageJump) {
    track({ event: EVENTS.paginationClicked, context: { page } });
    pendingScroll.current = null;
    open(page);
    if (page <= visible) {
      pendingJump.current = null;
      const isJumped = jumpToPage({ page, isKeyboardNavigation });
      if (isJumped && page !== current && isAnalyticsSearchVisible()) {
        track({ event: EVENTS.pageOpened, context: { page, method: 'number' } });
      }
    } else {
      pendingJump.current = { page, isKeyboardNavigation };
    }
  }

  const { jumpY, jumpToPage } = usePageViewport({
    list,
    bar,
    opened: visible,
    pages,
    select: setCurrent,
  });

  usePageScroll({
    list,
    jumpY,
    opened: visible,
    pages,
    open: (page) => {
      if (!pendingJump.current) {
        pendingScroll.current = page;
        open(page);
      }
    },
  });

  useLayoutEffect(() => {
    const target = pendingJump.current;
    if (target && target.page <= visible && jumpToPage(target)) {
      pendingJump.current = null;
      if (isAnalyticsSearchVisible()) {
        track({ event: EVENTS.pageOpened, context: { page: target.page, method: 'number' } });
      }
    }
    const scrolledPage = pendingScroll.current;
    if (scrolledPage && scrolledPage <= visible) {
      pendingScroll.current = null;
      if (isAnalyticsSearchVisible()) {
        track({ event: EVENTS.pageOpened, context: { page: scrolledPage, method: 'scroll' } });
      }
    }
  }, [visible, jumpToPage, track]);

  return {
    isFailed,
    retry: () => {
      track({ event: EVENTS.searchRetried, context: { area: 'pagination' } });
      retry();
    },
    isLoading,
    isPageNavVisible: isLoading || pages > 1,
    heading: t('catalog.results'),
    count: t('catalog.count', { count: total }),
    pages,
    current,
    groups,
    jump,
    bar,
    list,
    shown,
    total,
  };
}
