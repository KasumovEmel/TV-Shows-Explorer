import { Link } from 'wouter';

import { ChooseOption } from './routes/ChooseOption';
import { Summary } from './routes/Summary';
import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { Button } from '~/ui-kit/Button';
import type { BuyTicketProps } from './types';

import styles from './styles.module.css';


export function BuyTicket(props: BuyTicketProps) {
  const view = usePresenter(props);
  const headingId = 'buy-ticket-heading';

  return (
    <>
      <div className={styles.header}>
        <AppHeader account={props.account} contentHeadingId={headingId} />
      </div>
      <main className={styles.page}>
        <Link href="/" className={styles.exit}>
          {view.exitLabel}
        </Link>
        <h1 id={headingId} tabIndex={-1}>
          {view.title}
        </h1>
        {!view.isReady && <p role="status">{view.status}</p>}
        {view.isFailed && <Button onClick={view.retry}>{view.retryLabel}</Button>}
        {view.isReady && (
          <>
            <p className={styles.show}>{view.showTitle}</p>
            <ol className={styles.progress} aria-label={view.progressLabel}>
              {view.progress.map(({ id, label, isCurrent }) => (
                <li key={id} aria-current={isCurrent ? 'step' : undefined}>
                  {label}
                </li>
              ))}
            </ol>
            <h2 id="buy-ticket-step-heading" tabIndex={-1}>
              {view.stepTitle}
            </h2>
            <form onSubmit={view.submit}>
              {view.choice && <ChooseOption key={view.step} name={view.step} {...view.choice} />}
              {view.summary && <Summary fields={view.summary} />}
              <div className={styles.actions}>
                {view.back && (
                  <Button
                    type="button"
                    variant="chip"
                    onClick={view.back}
                    disabled={view.isPending}
                  >
                    {view.backLabel}
                  </Button>
                )}
                <Button type="submit" disabled={view.isActionDisabled}>
                  {view.actionLabel}
                </Button>
              </div>
              {view.isPending && <p role="status">{view.pendingLabel}</p>}
            </form>
          </>
        )}
      </main>
    </>
  );
}
