import type { StoredValue } from '../types';


export function writeStoredValue({ key, value }: StoredValue) {
  try {
    localStorage.setItem(key, value);

    return true;
  } catch {
    return false;
  }
}
