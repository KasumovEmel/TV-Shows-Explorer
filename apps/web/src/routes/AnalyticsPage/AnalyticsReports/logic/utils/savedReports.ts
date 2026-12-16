import { isReportQuery } from '../tasks/isReportQuery';
import { listStoredKeys, readStoredValue, writeStoredValue } from '~/lib/storage';
import type { SavedReport, SavedReportInput } from '../types/SavedReport';


export function reportStoragePrefix(email: string) {
  return `tv-shows-explorer.reports.v1:${encodeURIComponent(email)}:`;
}

export function readSavedReports(email: string): SavedReport[] {
  return listStoredKeys(reportStoragePrefix(email))
    .sort()
    .map(readSavedReport)
    .filter(isSavedReport);
}

export function saveReport({ email, name, query }: SavedReportInput) {
  const key = reportStoragePrefix(email) + JSON.stringify(name);

  return writeStoredValue({ key, value: JSON.stringify({ name, query }) });
}

function readSavedReport(key: string): unknown {
  const stored = readStoredValue(key);
  if (!stored) {
    return null;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

function isSavedReport(value: unknown): value is SavedReport {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const report = value as Partial<SavedReport>;

  return (
    typeof report.name === 'string' &&
    report.name.length > 0 &&
    report.name.length <= 80 &&
    isReportQuery(report.query)
  );
}
