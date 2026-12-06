import { Button } from '@components/Button';
import type { PageControlsProps } from './types';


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
