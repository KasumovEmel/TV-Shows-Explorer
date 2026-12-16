import type { ComponentPropsWithRef, ReactElement } from 'react';

import type { IconName } from '~/ui-kit/Icon';


type IconButton = {
  variant: 'icon' | 'framedIcon';
  icon: IconName | ReactElement;
  'aria-label': string;
  children?: never;
};

type TextButton = { variant?: 'primary' | 'chip'; icon?: IconName; children: string };

export type ButtonProps = { isTransparent?: boolean } & (
  | (Omit<ComponentPropsWithRef<'button'>, 'children'> & (IconButton | TextButton))
  | (ComponentPropsWithRef<'a'> & { href: string } & Omit<IconButton, 'children'>)
);
