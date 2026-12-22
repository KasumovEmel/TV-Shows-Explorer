import styles from './ChooseOption.module.css';


interface ChooseOptionProps {
  name: string;
  labelledBy: string;
  value: string;
  items: { id: string; label: string; isDisabled: boolean }[];
  select: (id: string) => void;
}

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
