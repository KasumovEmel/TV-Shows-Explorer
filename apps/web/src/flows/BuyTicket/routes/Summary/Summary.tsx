import type { SummaryProps } from './types';

import styles from './styles.module.css';


export function Summary({ fields }: SummaryProps) {
  return (
    <dl className={styles.summary}>
      {fields.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
