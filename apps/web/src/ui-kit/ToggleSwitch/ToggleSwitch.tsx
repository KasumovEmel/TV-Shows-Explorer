import type { ToggleSwitchProps } from './types';

import styles from './styles.module.css';


export function ToggleSwitch({
  label,
  isChecked,
  isDisabled,
  onToggle,
  className,
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      className={className}
      role="switch"
      aria-checked={isChecked}
      aria-disabled={isDisabled || undefined}
      onClick={isDisabled ? undefined : onToggle}
    >
      {label}
      <span className={styles.track} aria-hidden="true" />
    </button>
  );
}
