const FURIGANA_STORAGE_KEY = 'zenora_show_furigana';
export const FURIGANA_CHANGED_EVENT = 'zenora-furigana-changed';

export function getStoredFuriganaPreference(): boolean {
  try {
    return localStorage.getItem(FURIGANA_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function applyFuriganaPreference(enabled: boolean): void {
  if (typeof document !== 'undefined') {
    if (enabled) {
      document.documentElement.classList.remove('hide-furigana');
    } else {
      document.documentElement.classList.add('hide-furigana');
    }
  }
  try {
    localStorage.setItem(FURIGANA_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<boolean>(FURIGANA_CHANGED_EVENT, { detail: enabled }));
  }
}
