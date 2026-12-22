import styles from './TicketStepper.module.css';


interface TicketStepperProps {
  label: string;
  steps: { id: string; label: string }[];
  activePosition: number;
  activeLabelId: string;
}

export function TicketStepper({ label, steps, activePosition, activeLabelId }: TicketStepperProps) {
  return (
    <ol className={styles.progress} role="list" aria-label={label}>
      {steps.map((step, position) => (
        <li
          key={step.id}
          aria-current={position === activePosition ? 'step' : undefined}
          data-reached={position <= activePosition || undefined}
        >
          <span className={styles.marker} aria-hidden="true">
            {position + 1}
          </span>
          <span
            className={styles.stepLabel}
            id={position === activePosition ? activeLabelId : undefined}
          >
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}
