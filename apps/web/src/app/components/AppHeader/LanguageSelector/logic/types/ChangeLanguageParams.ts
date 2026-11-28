import type { Language } from '@/lib/localization';


export interface ChangeLanguageParams {
  language: Language;
  apply: (value: Language) => Promise<boolean>;
  remember: (value: Language) => void;
}
