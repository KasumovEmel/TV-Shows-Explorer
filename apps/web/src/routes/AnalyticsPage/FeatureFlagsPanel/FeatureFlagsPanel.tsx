import { usePresenter } from './usePresenter';
import { Button } from '~/ui-kit/Button';

import styles from './styles.module.css';


export function FeatureFlagsPanel() {
  const { controls, isSaving, isSaveDisabled, labels, change, submit } = usePresenter();

  return (
    <form className={styles.form} method="post" onSubmit={submit}>
      <fieldset disabled={isSaving}>
        <legend>{labels.flags}</legend>
        {controls.length === 0 && <p className={styles.loading}>{labels.loading}</p>}
        {controls.map(({ name, label, isChecked }) => (
          <label className={styles.flag} key={name}>
            <input type="checkbox" name={name} checked={isChecked} onChange={change} />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset disabled={isSaving}>
        <legend>{labels.credentials}</legend>
        <div className={styles.credentials}>
          <label>
            {labels.username}
            <input name="username" autoComplete="section-flags username" required />
          </label>
          <label>
            {labels.password}
            <input
              type="password"
              name="password"
              autoComplete="section-flags current-password"
              required
            />
          </label>
        </div>
      </fieldset>
      <div className={styles.actions}>
        <Button type="submit" variant="primary" disabled={isSaveDisabled}>
          {labels.save}
        </Button>
        <p role="status">{labels.feedback}</p>
      </div>
    </form>
  );
}
