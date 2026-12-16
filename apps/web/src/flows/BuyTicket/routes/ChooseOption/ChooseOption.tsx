import type { ChooseOptionProps } from './types';

import styles from './styles.module.css';


export function ChooseOption({ name, legend, value, items, select }: ChooseOptionProps) {
  return (
    <fieldset className={styles.group}>
      <legend>{legend}</legend>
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
