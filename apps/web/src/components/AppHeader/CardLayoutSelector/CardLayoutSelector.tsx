import { usePresenter } from './usePresenter';
import { ToggleSwitch } from '~/ui-kit/ToggleSwitch';
import type { CardLayoutSelectorProps } from './types';


export function CardLayoutSelector(props: CardLayoutSelectorProps) {
  const { label, isPoster, toggle } = usePresenter(props);

  return <ToggleSwitch label={label} isChecked={isPoster} onToggle={toggle} />;
}
