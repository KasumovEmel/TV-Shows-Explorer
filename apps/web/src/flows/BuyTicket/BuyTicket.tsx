import { Link } from 'wouter';

import { ChooseOption } from './routes/ChooseOption';
import { Summary } from './routes/Summary';
import { TicketStepper } from './TicketStepper';
import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { Button } from '~/ui-kit/Button';
import type { BuyTicketProps } from './types';

import styles from './styles.module.css';


export function BuyTicket(props: BuyTicketProps) {
  const view = usePresenter(props);
  const headingId = 'buy-ticket-heading';
  const stepHeadingId = 'buy-ticket-step-heading';

  return (
    <>
      <div className={styles.header}>
        <AppHeader account={props.account} contentHeadingId={headingId} />
      </div>
      <main className={styles.page}>
        <Link href="/" asChild>
          <Button
            href="/"
            variant="icon"
            icon="arrowLeft"
            className={styles.exit}
            aria-label={view.exitLabel}
            title={view.exitLabel}
          />
        </Link>
        <h1 id={headingId} tabIndex={-1}>
          {view.title}
        </h1>
        <TicketStepper {...view.progress} />
        {!view.isReady && <p role="status">{view.status}</p>}
        {view.isFailed && <Button onClick={view.retry}>{view.retryLabel}</Button>}
        {view.isReady && (
          <>
            <p className={styles.show}>{view.showTitle}</p>
            <h2 id={stepHeadingId} tabIndex={-1}>
              {view.stepTitle}
            </h2>
            <form onSubmit={view.submit}>
              {view.choice && (
                <ChooseOption
                  key={view.step}
                  name={view.step}
                  labelledBy={stepHeadingId}
                  {...view.choice}
                />
              )}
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
