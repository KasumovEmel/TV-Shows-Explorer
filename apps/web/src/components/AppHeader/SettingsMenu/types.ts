import type { PropsWithChildren } from 'react';

import type { AccountControls } from '~/features/session';


export interface SettingsMenuProps extends PropsWithChildren {
  account: AccountControls;
}
