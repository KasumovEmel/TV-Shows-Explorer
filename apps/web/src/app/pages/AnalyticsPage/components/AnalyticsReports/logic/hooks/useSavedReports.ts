import { useEffect, useState } from 'react';

import { readSavedReports, reportStoragePrefix, saveReport } from '../tasks/savedReports';
import type { GetAnalyticsReportParams } from '@/api/generated/catalog.schemas';


export function useSavedReports(email: string) {
  const [reports, setReports] = useState(() => readSavedReports(email));
  const [name, setName] = useState('');
  const [selection, setSelection] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isFailed, setIsFailed] = useState(false);

  useEffect(() => {
    const prefix = reportStoragePrefix(email);

    function onStorage(event: StorageEvent) {
      if (event.key?.startsWith(prefix) || event.key === null) {
        setReports(readSavedReports(email));
      }
    }

    window.addEventListener('storage', onStorage);

    return () => window.removeEventListener('storage', onStorage);
  }, [email]);

  function resetStatus() {
    setIsSaved(false);
    setIsFailed(false);
  }

  function rename(next: string) {
    resetStatus();
    setName(next);
  }

  function open(next: string) {
    const report = reports.find(({ name }) => name === next);
    setSelection(report?.name ?? '');
    rename(report?.name ?? '');

    return report?.query;
  }

  function save(query: GetAnalyticsReportParams) {
    const title = name.trim();
    if (!title) {
      return;
    }
    const isWritten = saveReport({ email, name: title, query });
    setIsSaved(isWritten);
    setIsFailed(!isWritten);
    if (isWritten) {
      setName(title);
      setSelection(title);
      setReports(readSavedReports(email));
    }
  }

  return {
    name,
    selection: reports.some(({ name }) => name === selection) ? selection : '',
    reports,
    isSaved,
    isFailed,
    open,
    rename,
    resetStatus,
    save,
  };
}
