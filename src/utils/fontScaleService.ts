export type JapaneseFontSize = 'normal' | 'large' | 'xlarge';

const FONT_SIZE_KEY = 'zenora_jp_font_size_v1';
export const JP_FONT_SIZE_CHANGED_EVENT = 'zenora:jp-font-size-changed';

export function getStoredJapaneseFontSize(): JapaneseFontSize {
  if (typeof window === 'undefined') return 'normal';
  const raw = localStorage.getItem(FONT_SIZE_KEY);
  if (raw === 'large' || raw === 'xlarge' || raw === 'normal') return raw;
  return 'normal';
}

export function applyJapaneseFontSize(size: JapaneseFontSize): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-jp-size', size);
  }
  if (typeof window !== 'undefined') {
    localStorage.setItem(FONT_SIZE_KEY, size);
    window.dispatchEvent(new CustomEvent(JP_FONT_SIZE_CHANGED_EVENT, { detail: size }));
  }
}
