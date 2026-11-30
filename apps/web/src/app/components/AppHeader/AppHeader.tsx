import { Link } from 'wouter';

import { CardLayoutSelector } from './CardLayoutSelector';
import { LanguageSelector } from './LanguageSelector';
import { PageSwitcher } from './PageSwitcher';
import { SettingsMenu } from './SettingsMenu';
import { ThemeSelector } from './ThemeSelector';
import { usePresenter } from './usePresenter';
import { Brand } from '@components/Brand';
import type { AppHeaderProps } from './types';

import styles from './styles.module.css';


export function AppHeader({
  isFavoritesPage = false,
  isLoginPage,
  count,
  account,
}: AppHeaderProps) {
  const { path, login } = usePresenter();

  return (
    <header className={styles.toolbar}>
      <Link href="/" asChild>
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
          <CardLayoutSelector />
        </SettingsMenu>
      </div>
    </header>
  );
}
