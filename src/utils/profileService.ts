export const PROFILE_CHANGED_EVENT = 'zenora-profile-changed';
export const LAST_BAB_CHANGED_EVENT = 'zenora-last-bab-changed';

const PROFILE_NAME_KEY = 'zenora_profile_name';
const PROFILE_USERNAME_KEY = 'zenora_profile_username';
const LAST_BAB_KEY = 'zenora_last_bab';

export function getStoredDisplayName(user?: any): string {
  if (typeof window !== 'undefined') {
    const localName = localStorage.getItem(PROFILE_NAME_KEY);
    if (localName && localName.trim()) return localName.trim();
  }
  return (
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    (user?.email ? user.email.split('@')[0] : 'Pelajar')
  );
}

export function getStoredUsername(user?: any): string {
  if (typeof window !== 'undefined') {
    const localUser = localStorage.getItem(PROFILE_USERNAME_KEY);
    if (localUser && localUser.trim()) return localUser.trim();
  }
  return (
    user?.user_metadata?.username ||
    (user?.email ? user.email.split('@')[0] : 'tamu')
  );
}

export function saveLocalProfile(name: string, username?: string): void {
  if (typeof window === 'undefined') return;
  const cleanName = name.trim();
  if (cleanName) localStorage.setItem(PROFILE_NAME_KEY, cleanName);
  if (username && username.trim()) {
    localStorage.setItem(PROFILE_USERNAME_KEY, username.trim());
  }
  window.dispatchEvent(
    new CustomEvent(PROFILE_CHANGED_EVENT, {
      detail: { displayName: cleanName, username: username?.trim() },
    })
  );
}

export function getLastVisitedBab(): number {
  if (typeof window === 'undefined') return 1;
  const raw = parseInt(localStorage.getItem(LAST_BAB_KEY) || '1', 10);
  return Number.isFinite(raw) && raw >= 1 && raw <= 50 ? raw : 1;
}

export function saveLastVisitedBab(bab: number): void {
  if (typeof window === 'undefined') return;
  if (!Number.isFinite(bab) || bab < 1 || bab > 50) return;
  localStorage.setItem(LAST_BAB_KEY, String(bab));
  window.dispatchEvent(new CustomEvent(LAST_BAB_CHANGED_EVENT, { detail: bab }));
}
