import type { ComponentPropsWithRef, ReactElement } from 'react';

import { Icon } from '~/ui-kit/Icon';
import type { IconName } from '~/ui-kit/Icon';

import styles from './Button.module.css';


type IconButton = {
  variant: 'icon' | 'framedIcon';
  icon: IconName | ReactElement;
  'aria-label': string;
  children?: never;
};

type TextButton = { variant?: 'primary' | 'chip'; icon?: IconName; children: string };

type ButtonProps = { isTransparent?: boolean } & (
  | (Omit<ComponentPropsWithRef<'button'>, 'children'> & (IconButton | TextButton))
  | (ComponentPropsWithRef<'a'> & { href: string } & Omit<IconButton, 'children'>)
);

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
