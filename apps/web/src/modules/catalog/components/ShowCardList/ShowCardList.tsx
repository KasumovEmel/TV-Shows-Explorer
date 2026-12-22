import { usePresenter } from './usePresenter';
import type { ShowCardListProps } from './types';


export function ShowCardList({ className, ...props }: ShowCardListProps) {
  const { layout, listClass } = usePresenter(className);

  return <ul {...props} data-layout={layout} className={listClass} />;
}
