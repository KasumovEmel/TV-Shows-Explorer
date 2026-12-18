import type { ChooseOptionProps } from './types';

import styles from './styles.module.css';


export function ChooseOption({ name, labelledBy, value, items, select }: ChooseOptionProps) {
  return (
    <fieldset className={styles.group} aria-labelledby={labelledBy}>
      <div className={styles.choices}>
        {items.map(({ id, label, isDisabled }) => (
          <label key={id}>
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              disabled={isDisabled}
              onChange={() => select(id)}
              required
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
