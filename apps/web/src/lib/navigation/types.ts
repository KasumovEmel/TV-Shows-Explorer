export type OnLocationChange = () => void;

export interface Navigation {
  path: string;
  replace?: boolean;
  onNavigate?: () => void;
}
