import type { MouseEventHandler } from 'react';


export interface BrandProps {
  href?: string;
  isCompactOnMobile?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}
