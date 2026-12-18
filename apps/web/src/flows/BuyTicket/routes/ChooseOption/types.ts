export interface ChooseOptionProps {
  name: string;
  legend: string;
  value: string;
  items: { id: string; label: string; isDisabled: boolean }[];
  select: (id: string) => void;
}
