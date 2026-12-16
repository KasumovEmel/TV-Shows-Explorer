import { Link } from 'wouter';

import { CardLayoutSelector } from './CardLayoutSelector';
import { LanguageSelector } from './LanguageSelector';
import { PageSwitcher } from './PageSwitcher';
import { SettingsMenu } from './SettingsMenu';
import { ThemeSelector } from './ThemeSelector';
import { usePresenter } from './usePresenter';
import { Brand } from '~/components/Brand';
import { upcomingShowsPath } from '~/domains/tickets/navigation';
import type { AppHeaderProps } from './types';

import styles from './styles.module.css';


export function AppHeader({
  isAnalyticsPage,
  isFavoritesPage = false,
  isLoginPage,
  count,
  account,
  contentHeadingId,
}: AppHeaderProps) {
  const { path, login, tickets, adminConsole, skipToContent, onHomeClick } = usePresenter();

  return (
    <header className={styles.toolbar}>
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
          <CardLayoutSelector isAnalyticsPage={isAnalyticsPage} />
          {account.email && (
            <Link href="/admin/analytics" aria-current={isAnalyticsPage ? 'page' : undefined}>
              {adminConsole}
            </Link>
          )}
          {account.email && (
            <Link
              href={upcomingShowsPath}
              aria-current={path === upcomingShowsPath ? 'page' : undefined}
            >
              {tickets}
            </Link>
          )}
        </SettingsMenu>
      </div>
    </header>
  );
}
