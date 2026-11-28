import type { StoredValue } from '../types';


export function writeStoredValue({ key, value }: StoredValue) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Settings still apply for this visit when storage is unavailable.
  }
}
