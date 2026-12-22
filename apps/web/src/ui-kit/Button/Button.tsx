import { Icon } from '~/ui-kit/Icon';
import type { ButtonProps } from './types';

import styles from './styles.module.css';


export function Button({
  variant = 'primary',
  isTransparent = false,
  className = '',
  icon,
  children,
  ...control
}: ButtonProps) {
  const size = variant === 'chip' ? 16 : 21;
  const classes = [styles.button, styles[variant], isTransparent && styles.transparent, className]
    .filter(Boolean)
    .join(' ');
  const glyph = typeof icon === 'string' ? <Icon name={icon} size={size} /> : icon;
  if ('href' in control) {
    return (
      <a {...control} className={classes}>
        {glyph}
        {children}
      </a>
    );
  }

  return (
    <button type="button" {...control} className={classes}>
      {glyph}
      {children}
    </button>
  );
}
