import type { Show } from '~/domains/catalog/types/Show';


export interface ShowCardProps {
  headingTag?: 'h2' | 'h3';
  show: Show;
  isSaved: boolean;
  isPosterPriority: boolean;
  isActionVisible?: boolean;
  isLoading?: boolean;
  isFailed?: boolean;
  onAction: (button: HTMLButtonElement) => void | Promise<unknown>;
}
