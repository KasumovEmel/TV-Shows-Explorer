import type { RefObject } from 'react';

import type { SearchFieldProps } from './SearchField';


export interface SearchIntroProps {
  headingId: string;
  isRestored: boolean;
  introRef: RefObject<HTMLElement | null>;
  field: SearchFieldProps;
}
