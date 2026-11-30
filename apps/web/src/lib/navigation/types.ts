import type { NavigateOptions } from 'wouter';


export interface PageNavigationOptions extends NavigateOptions {
  beforeNavigate?: () => boolean;
}
