import { Button } from '~/ui-kit/Button';


interface PageControlsProps {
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

export function PageControls({
  isLoading,
  isFailed,
  isMoreAvailable,
  loadingLabel,
  errorLabel,
  retryLabel,
  moreLabel,
  more,
  retry,
}: PageControlsProps) {
  if (isFailed) {
    return (
      <>
        <p role="status">{errorLabel}</p>
        <Button onClick={retry}>{retryLabel}</Button>
      </>
    );
  }

  return (
    <>
      {isLoading && <p role="status">{loadingLabel}</p>}
      {isMoreAvailable && (
        <Button disabled={isLoading} onClick={more}>
          {moreLabel}
        </Button>
      )}
    </>
  );
}
