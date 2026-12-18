export interface ToggleSwitchProps {
  label: string;
  isChecked: boolean;
  isDisabled?: boolean;
  onToggle: () => void;
  className?: string;
}
