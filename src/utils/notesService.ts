const NOTES_KEY_PREFIX = 'zenora_personal_notes_v1';

function getNotesStorageKey(uid?: string | null): string {
  return `${NOTES_KEY_PREFIX}:${uid || 'guest'}`;
}

function readNotesMap(uid?: string | null): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getNotesStorageKey(uid));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getPersonalNote(itemKey: string, uid?: string | null): string {
  const map = readNotesMap(uid);
  return typeof map[itemKey] === 'string' ? map[itemKey] : '';
}

export function savePersonalNote(itemKey: string, text: string, uid?: string | null): void {
  if (typeof window === 'undefined') return;
  const map = readNotesMap(uid);
  const cleaned = text.trim();
  if (!cleaned) {
    delete map[itemKey];
  } else {
    map[itemKey] = cleaned.slice(0, 600);
  }
  localStorage.setItem(getNotesStorageKey(uid), JSON.stringify(map));
}
