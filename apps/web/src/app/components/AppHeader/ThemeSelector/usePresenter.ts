import { useTheme } from './logic/hooks/useTheme';
import { EVENTS, useTrackAnalytics } from '@/lib/analytics';
import { useTranslation } from '@/lib/localization';


const icons = { system: 'sunMoon', dark: 'moon', light: 'sun' } as const;

export function usePresenter() {
  const { t } = useTranslation();
  const { mode, onToggleTheme } = useTheme();
  const { track } = useTrackAnalytics();

  return {
    title: t('settings.theme'),
    current: t(`themeMode.${mode}`),
    themeIcon: icons[mode],
    themeLabel: t(`theme.${mode}`),
    onToggleTheme: () => {
      const mode = onToggleTheme();
      track({ event: EVENTS.themeChanged, context: { mode } });
    },
  };
}
