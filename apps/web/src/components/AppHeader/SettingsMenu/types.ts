import type { PropsWithChildren } from 'react';

import type { AccountControls } from '~/domains/auth/features/session';


export interface SettingsMenuProps extends PropsWithChildren {
  account: AccountControls;
}
