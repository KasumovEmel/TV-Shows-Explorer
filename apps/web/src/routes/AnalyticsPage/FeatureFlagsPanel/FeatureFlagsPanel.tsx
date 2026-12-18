import { usePresenter } from './usePresenter';
import { ToggleSwitch } from '~/ui-kit/ToggleSwitch';

import styles from './styles.module.css';


export function FeatureFlagsPanel() {
  const { controls, isSaving, labels } = usePresenter();

  return (
    <div className={styles.panel}>
      <fieldset className={styles.flags}>
        <legend>{labels.flags}</legend>
        {controls.length === 0 && <p className={styles.loading}>{labels.loading}</p>}
        {controls.map(({ name, label, isChecked, toggle }) => (
          <ToggleSwitch
            key={name}
            className={styles.flag}
            label={label}
            isChecked={isChecked}
            isDisabled={isSaving}
            onToggle={toggle}
          />
        ))}
      </fieldset>
      <p className={styles.feedback} role="status">
        {labels.feedback}
      </p>
    </div>
  );
}
