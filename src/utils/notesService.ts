export type NotebookItemType = 'kanji' | 'vocabulary' | 'grammar' | 'sentence' | 'material';

export interface UnifiedNotebookEntry {
  key: string;
  materialType: NotebookItemType;
  label: string;
  collection: string;
  tags: string[];
  note: string;
  createdAt: string;
  updatedAt: string;
}

const NOTES_KEY_PREFIX = 'zenora_personal_notes_v1';
const NOTEBOOK_META_PREFIX = 'zenora_unified_notebook_v1';

function getNotesStorageKey(uid?: string | null): string {
  return `${NOTES_KEY_PREFIX}:${uid || 'guest'}`;
}

function getMetaStorageKey(uid?: string | null): string {
  return `${NOTEBOOK_META_PREFIX}:${uid || 'guest'}`;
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

function readMetaMap(uid?: string | null): Record<string, Omit<UnifiedNotebookEntry, 'note'>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(getMetaStorageKey(uid));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function inferTypeFromKey(itemKey: string): NotebookItemType {
  if (itemKey.startsWith('kanji')) return 'kanji';
  if (itemKey.startsWith('vocab') || itemKey.startsWith('kotoba')) return 'vocabulary';
  if (itemKey.startsWith('grammar')) return 'grammar';
  if (itemKey.startsWith('sentence')) return 'sentence';
  return 'material';
}

export function getPersonalNote(itemKey: string, uid?: string | null): string {
  const map = readNotesMap(uid);
  return typeof map[itemKey] === 'string' ? map[itemKey] : '';
}

export function savePersonalNote(itemKey: string, text: string, uid?: string | null): void {
  if (typeof window === 'undefined') return;
  const map = readNotesMap(uid);
  const metaMap = readMetaMap(uid);
  const cleaned = text.trim();
  const now = new Date().toISOString();

  if (!cleaned) {
    delete map[itemKey];
    delete metaMap[itemKey];
  } else {
    map[itemKey] = cleaned.slice(0, 600);
    const existing = metaMap[itemKey];
    metaMap[itemKey] = {
      key: itemKey,
      materialType: existing?.materialType || inferTypeFromKey(itemKey),
      label: existing?.label || itemKey,
      collection: existing?.collection || 'Umum',
      tags: existing?.tags || [],
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
  }
  localStorage.setItem(getNotesStorageKey(uid), JSON.stringify(map));
  localStorage.setItem(getMetaStorageKey(uid), JSON.stringify(metaMap));
}

export function saveUnifiedNotebookEntry(
  entry: Omit<UnifiedNotebookEntry, 'createdAt' | 'updatedAt'>,
  uid?: string | null
): void {
  if (typeof window === 'undefined') return;
  const map = readNotesMap(uid);
  const metaMap = readMetaMap(uid);
  const now = new Date().toISOString();
  const existing = metaMap[entry.key];

  map[entry.key] = entry.note.trim().slice(0, 600);
  metaMap[entry.key] = {
    key: entry.key,
    materialType: entry.materialType,
    label: entry.label.trim() || entry.key,
    collection: entry.collection.trim() || 'Umum',
    tags: entry.tags.map((t) => t.trim()).filter(Boolean),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  localStorage.setItem(getNotesStorageKey(uid), JSON.stringify(map));
  localStorage.setItem(getMetaStorageKey(uid), JSON.stringify(metaMap));
}

export function listUnifiedNotebookEntries(uid?: string | null): UnifiedNotebookEntry[] {
  const map = readNotesMap(uid);
  const metaMap = readMetaMap(uid);
  const keys = Array.from(new Set([...Object.keys(map), ...Object.keys(metaMap)]));
  return keys
    .filter((k) => Boolean(map[k]))
    .map((k) => {
      const meta = metaMap[k];
      return {
        key: k,
        materialType: meta?.materialType || inferTypeFromKey(k),
        label: meta?.label || k,
        collection: meta?.collection || 'Umum',
        tags: meta?.tags || [],
        note: map[k] || '',
        createdAt: meta?.createdAt || new Date().toISOString(),
        updatedAt: meta?.updatedAt || new Date().toISOString(),
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
