export interface PageControlsProps {
  isLoading: boolean;
  isFailed: boolean;
  isMoreAvailable: boolean;
  loadingLabel: string;
  errorLabel: string;
  retryLabel: string;
  moreLabel: string;
  more: () => void;
  retry: () => void;
}
