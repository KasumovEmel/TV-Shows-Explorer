import { useRef } from 'react';

import { EVENTS, useTrackAnalytics } from '@/lib/analytics';
import type { AnalyticsField } from '@/lib/analytics';


export function useTrackFieldEdit(field: AnalyticsField) {
  const { track } = useTrackAnalytics();
  const isEdited = useRef(false);

  function recordEdit() {
    if (!isEdited.current) {
      isEdited.current = true;
      track({ event: EVENTS.fieldEdited, context: { field } });
    }
  }

  function resetEdit() {
    isEdited.current = false;
  }

  return { recordEdit, resetEdit };
}
