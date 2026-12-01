import { usePresenter } from './usePresenter';
import type { PageLayoutProps } from './types';


export function PageLayout({ screen, search, children }: PageLayoutProps) {
  usePresenter(screen);

  return (
    <>
      <div hidden={screen !== 'search'}>{search}</div>
      {children}
    </>
  );
}
