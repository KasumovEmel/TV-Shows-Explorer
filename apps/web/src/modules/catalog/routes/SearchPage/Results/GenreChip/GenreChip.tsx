import { usePresenter } from './usePresenter';
import { Button } from '~/ui-kit/Button';
import type { GenreChipProps } from './types';


export function GenreChip(props: GenreChipProps) {
  const { isSelected, select } = props;
  const { label } = usePresenter(props);

  return (
    <Button variant="chip" aria-pressed={isSelected} onClick={select}>
      {label}
    </Button>
  );
}
