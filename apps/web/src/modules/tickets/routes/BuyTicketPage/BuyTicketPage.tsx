import { Link } from 'wouter';

import { ChooseOption } from './ChooseOption';
import { TicketStepper } from './TicketStepper';
import { usePresenter } from './usePresenter';
import { AppHeader } from '~/components/AppHeader';
import { Ticket } from '~/modules/tickets/components/Ticket';
import { Button } from '~/ui-kit/Button';
import type { BuyTicketPageProps } from './types';

import styles from './styles.module.css';


export function BuyTicketPage(props: BuyTicketPageProps) {
  const view = usePresenter(props);
  const headingId = 'buy-ticket-heading';
  const stepLabelId = 'buy-ticket-step-label';

  return (
    <>
      <div className={styles.masthead} data-payment={view.summary ? '' : undefined}>
        <AppHeader
          account={props.account}
          contentHeadingId={headingId}
          ticketLinkRef={view.ticketLinkRef}
        />
      </div>
      <main className={styles.page}>
        <header className={styles.header}>
          <Link href="/" className={styles.exit}>
            {view.exitLabel}
          </Link>
          <TicketStepper activeLabelId={stepLabelId} {...view.progress} />
          <div className={styles.movie}>
            {view.poster && (
              <img
                key={view.poster}
                className={styles.poster}
                src={view.poster}
                alt=""
                width={106}
                height={120}
                onError={view.hidePoster}
              />
            )}
            <h1 id={headingId} tabIndex={-1}>
              {view.title}
            </h1>
          </div>
        </header>
        {view.isReady ? (
          <form className={styles.form} onSubmit={view.submit}>
            <section
              id="buy-ticket-step-content"
              className={styles.content}
              aria-labelledby={stepLabelId}
              tabIndex={-1}
            >
              {view.choice && (
                <ChooseOption
                  key={view.step}
                  name={view.step}
                  labelledBy={stepLabelId}
                  {...view.choice}
                />
              )}
              {view.summary && <Ticket {...view.summary} />}
              {view.isPending && <p role="status">{view.pendingLabel}</p>}
            </section>
            <footer className={styles.actions}>
              {view.back && (
                <Button
                  type="button"
                  className={styles.back}
                  onClick={view.back}
                  disabled={view.isPending}
                >
                  {view.backLabel}
                </Button>
              )}
              <Button type="submit" className={styles.next} disabled={view.isActionDisabled}>
                {view.actionLabel}
              </Button>
            </footer>
          </form>
        ) : (
          <div className={styles.content}>
            <p role="status">{view.status}</p>
            {view.isFailed && <Button onClick={view.retry}>{view.retryLabel}</Button>}
          </div>
        )}
      </main>
    </>
  );
}
