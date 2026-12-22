import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { Button } from '~/ui-kit/Button';
import type { LoginPageProps } from './types';

import styles from './styles.module.css';


export function LoginPage(props: LoginPageProps) {
  const { submit, title, emailLabel, buttonLabel, recordEdit, resetEdit } = usePresenter(props);
  const headingId = 'login-heading';

  return (
    <>
      <div className={styles.header}>
        <AppHeader
          isLoginPage
          isDividerVisible={false}
          account={props.account}
          contentHeadingId={headingId}
        />
      </div>
      <main className={styles.page}>
        <h1 id={headingId} tabIndex={-1}>
          {title}
        </h1>
        <form className={styles.form} onSubmit={submit}>
          <label htmlFor="login-email">{emailLabel}</label>
          <input
            id="login-email"
            type="email"
            name="email"
            autoComplete="username"
            spellCheck={false}
            onChange={recordEdit}
            onBlur={resetEdit}
            required
          />
          <Button type="submit" disabled={props.account.isPending}>
            {buttonLabel}
          </Button>
        </form>
      </main>
    </>
  );
}
