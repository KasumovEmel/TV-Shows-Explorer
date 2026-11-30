import type { Show } from '@/app/types/show.types';


export interface ShowCardProps {
  headingTag?: 'h2' | 'h3';
  show: Show;
  isSaved: boolean;
  isActionVisible?: boolean;
  isLoading?: boolean;
  isFailed?: boolean;
  onAction: (button: HTMLButtonElement) => void | Promise<unknown>;
}
