import { useEffect, useId, useRef, useState } from 'react';
import type { FocusEvent, KeyboardEvent } from 'react';

import { EVENTS, useTrackAnalytics } from '~/lib/analytics';
import { useTranslation } from '~/lib/localization';
import type { SettingsMenuProps } from './types';


export function usePresenter({ account }: SettingsMenuProps) {
  const { t } = useTranslation();
  const { track } = useTrackAnalytics();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    const close = () => setIsOpen(false);

    document.addEventListener('pointerdown', dismissOutside);
    window.addEventListener('blur', close);

    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      window.removeEventListener('blur', close);
    };
  }, [isOpen]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && isOpen) {
      event.stopPropagation();
      setIsOpen(false);
      trigger.current?.focus();
    }
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    // WebKit can clear focus when clicking another menu button. Outside clicks use pointerdown.
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  }

  function logout() {
    setIsOpen(false);
    trigger.current?.focus();
    account.logout();
  }

  function toggle() {
    track({ event: EVENTS.headerMenuClicked, context: { isOpen: !isOpen } });
    setIsOpen(!isOpen);
  }

  return {
    root,
    trigger,
    isOpen,
    panelId,
    menuLabel: t('settings.menu'),
    logoutLabel: t('auth.logout'),
    toggle,
    onBlur,
    onKeyDown,
    logout,
  };
}
