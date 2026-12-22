import { usePresenter } from './usePresenter';
import { Button } from '~/ui-kit/Button';
import { Icon } from '~/ui-kit/Icon';
import type { SearchFieldProps } from './types';

import styles from './styles.module.css';


export function SearchField(props: SearchFieldProps) {
  const { value, inputRef } = props;
  const { change, resetEdit, submit, clear, label, placeholder, clearLabel } = usePresenter(props);

  return (
    <form onSubmit={submit} role="search" className={styles.field}>
      <Icon name="search" size={22} />
      <input
        type="search"
        ref={inputRef}
        value={value}
        aria-label={label}
        placeholder={placeholder}
        onChange={change}
        onBlur={resetEdit}
      />
      {value && <Button variant="icon" icon="close" aria-label={clearLabel} onClick={clear} />}
    </form>
  );
}
