import { Link } from 'wouter';

import { LanguageSelector } from './LanguageSelector';
import { PageSwitcher } from './PageSwitcher';
import { SettingsMenu } from './SettingsMenu';
import { ThemeSelector } from './ThemeSelector';
import { usePresenter } from './usePresenter';
import { Brand } from '~/components/Brand';
import { upcomingShowsPath } from '~/modules/tickets/navigation';
import { Button } from '~/ui-kit/Button';
import type { AppHeaderProps } from './types';

import styles from './styles.module.css';


export function AppHeader({
  isDividerVisible = true,
  isAnalyticsPage,
  isFavoritesPage = false,
  isLoginPage,
  count,
  account,
  contentHeadingId,
  ticketLinkRef,
}: AppHeaderProps) {
  const { path, login, tickets, adminConsole, skipToContent, onHomeClick } = usePresenter();

  return (
    <header className={styles.toolbar} data-divider={isDividerVisible || undefined}>
      <a className={styles.skipLink} href={'#' + contentHeadingId}>
        {skipToContent}
      </a>
      <Link href="/" asChild onClick={onHomeClick}>
        <Brand isCompactOnMobile={!!account.email} />
      </Link>
      <div className={styles.controls}>
        {account.email && (
          <>
            <span className={styles.email} title={account.email}>
              {account.email}
            </span>
            <PageSwitcher count={count} isFavoritesPage={isFavoritesPage} />
            <Link href={upcomingShowsPath} asChild>
              <Button
                ref={ticketLinkRef}
                variant="framedIcon"
                isTransparent
                icon="ticket"
                href={upcomingShowsPath}
                className={styles.ticketLink}
                aria-label={tickets}
                aria-current={path === upcomingShowsPath ? 'page' : undefined}
                title={tickets}
              />
            </Link>
          </>
        )}
        {account.email === null && (
          <Link
            className={styles.login}
            href="/login"
            aria-current={isLoginPage ? 'page' : undefined}
          >
            {login}
          </Link>
        )}
        <SettingsMenu key={path} account={account}>
          <LanguageSelector />
          <ThemeSelector />
          {account.email && (
            <Link href="/admin/analytics" aria-current={isAnalyticsPage ? 'page' : undefined}>
              {adminConsole}
            </Link>
          )}
        </SettingsMenu>
      </div>
    </header>
  );
}
