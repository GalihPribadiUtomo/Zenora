import React, { useEffect, useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Calendar,
  Edit3,
  Check,
  X,
  Moon,
  Sun,
  Monitor,
  Bell,
  Cloud,
  LogOut,
  LogIn,
  RefreshCw,
  Shield,
  Lock,
  Languages,
  Target,
  Compass,
  Settings,
} from 'lucide-react';
import { triggerOnboardingReplay } from '../utils/onboardingService';
import type { UserStats, NotificationPreferences } from '../types';
import { sound } from '../utils/audio';
import { supabase } from '../lib/supabase';
import {
  getNotificationPreferences,
  saveNotificationPreferences,
  requestBrowserNotificationPermission,
} from '../utils/notificationService';
import { ThemePreference } from '../utils/themeService';
import {
  getStoredFuriganaPreference,
  applyFuriganaPreference,
  FURIGANA_CHANGED_EVENT,
} from '../utils/furiganaService';
import {
  getStoredDisplayName,
  getStoredUsername,
  saveLocalProfile,
} from '../utils/profileService';
import {
  JapaneseFontSize,
  getStoredJapaneseFontSize,
  applyJapaneseFontSize,
} from '../utils/fontScaleService';
import {
  WeeklyGoals,
  getStoredWeeklyGoals,
  saveWeeklyGoals,
} from '../utils/weeklyGoalService';

interface ProfileSectionProps {
  stats: UserStats;
  user: any; // Supabase User | null
  onOpenAuth: () => void;
  onSignOut: () => void;
  isSyncing: boolean;
  onSync: () => void;
  onNavigate: (tab: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  themePreference?: ThemePreference;
  onChangeThemePreference?: (pref: ThemePreference) => void;
  isAdminMode?: boolean;
  onOpenAdminAuth?: () => void;
  onExitAdminMode?: () => void;
  viewMode?: 'profile' | 'settings';
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  stats,
  user,
  onOpenAuth,
  onSignOut,
  isSyncing,
  onSync,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  themePreference = darkMode ? 'dark' : 'light',
  onChangeThemePreference,
  isAdminMode = false,
  onOpenAdminAuth,
  onExitAdminMode,
  viewMode = 'profile',
}) => {
  const initialName = getStoredDisplayName(user);
  const initialUsername = getStoredUsername(user);

  const [displayName, setDisplayName] = useState<string>(initialName);
  const [username, setUsername] = useState<string>(initialUsername);
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(initialName);
  const [draftUsername, setDraftUsername] = useState(initialUsername);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(() => {
    return parseInt(localStorage.getItem('zenora_daily_goal') || '30', 10);
  });
  const [targetJlpt, setTargetJlpt] = useState<string>(() => {
    return localStorage.getItem('zenora_target_jlpt') || 'N5';
  });
  const [furiganaEnabled, setFuriganaEnabled] = useState<boolean>(() => getStoredFuriganaPreference());
  const [jpFontSize, setJpFontSize] = useState<JapaneseFontSize>(() => getStoredJapaneseFontSize());
  const [weeklyGoals, setWeeklyGoals] = useState<WeeklyGoals>(() => getStoredWeeklyGoals());
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(() => getNotificationPreferences());
  const [browserPermStatus, setBrowserPermStatus] = useState<string>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  useEffect(() => {
    const syncFurigana = (e: Event) => {
      const next = (e as CustomEvent<boolean>).detail;
      if (typeof next === 'boolean') setFuriganaEnabled(next);
    };
    window.addEventListener(FURIGANA_CHANGED_EVENT, syncFurigana);
    return () => window.removeEventListener(FURIGANA_CHANGED_EVENT, syncFurigana);
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim();
    const cleanUser = draftUsername.trim().replace(/[^a-zA-Z0-9_.-]/g, '');
    if (!cleanName) {
      setProfileNotice('Nama lengkap tidak boleh kosong.');
      return;
    }

    setSavingProfile(true);
    setProfileNotice(null);
    try {
      saveLocalProfile(cleanName, cleanUser || username);

      if (user && supabase) {
        const { error } = await supabase.auth.updateUser({
          data: { full_name: cleanName, username: cleanUser || username },
        });
        if (error) {
          setProfileNotice(`Tersimpan lokal (${error.message})`);
        } else {
          setProfileNotice('Profil berhasil diperbarui.');
        }
      } else {
        setProfileNotice('Profil lokal berhasil diperbarui.');
      }

      setDisplayName(cleanName);
      if (cleanUser) setUsername(cleanUser);
      setIsEditing(false);
      sound.playCorrect();
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleFurigana = () => {
    sound.playClick();
    const next = !furiganaEnabled;
    setFuriganaEnabled(next);
    applyFuriganaPreference(next);
  };

  const handleSetDailyGoal = (mins: number) => {
    sound.playClick();
    setDailyGoalMinutes(mins);
    localStorage.setItem('zenora_daily_goal', mins.toString());
  };

  const handleSetTargetJlpt = (level: string) => {
    sound.playClick();
    setTargetJlpt(level);
    localStorage.setItem('zenora_target_jlpt', level);
  };

  const handleUpdateNotifPref = (key: keyof NotificationPreferences, value: any) => {
    sound.playClick();
    const next = { ...notifPrefs, [key]: value };
    setNotifPrefs(next);
    saveNotificationPreferences(next);
  };

  const handleRequestBrowserPerm = async () => {
    sound.playClick();
    const perm = await requestBrowserNotificationPermission();
    setBrowserPermStatus(perm);
    const next = { ...notifPrefs, browserNotifications: perm === 'granted' };
    setNotifPrefs(next);
    saveNotificationPreferences(next);
    if (perm === 'granted') sound.playCorrect();
  };

  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture || '';
  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-left animate-fade-in pb-12">
      {viewMode === 'settings' ? (
        <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-black text-[var(--text-primary)] font-['Manrope']">
                Pengaturan
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Kelola preferensi belajar, tampilan, notifikasi, akun, serta keamanan dalam satu halaman.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigate('profil');
            }}
            className="self-start sm:self-auto px-4 py-2 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-[var(--text-primary)] border border-[var(--border)] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span>Lihat Profil</span>
          </button>
        </section>
      ) : (
        <>
          {/* 1. PROFILE HEADER */}
          <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="w-16 h-16 rounded-full object-cover border border-[var(--border)] shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center text-xl font-black font-['Manrope'] shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black text-[var(--text-primary)] font-['Manrope'] truncate">
                {displayName}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  user
                    ? 'bg-[var(--success-bg)] text-[var(--success)]'
                    : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                }`}
              >
                {user ? 'Akun Terhubung' : 'Mode Tamu'}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] truncate">
              @{username}
              {user?.email ? ` · ${user.email}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setDraftName(displayName);
            setDraftUsername(username);
            setIsEditing((prev) => !prev);
            setProfileNotice(null);
          }}
          className="self-start sm:self-auto px-4 py-2 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] text-[var(--text-primary)] border border-[var(--border)] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{isEditing ? 'Tutup Edit' : 'Edit Profil'}</span>
        </button>
      </section>

      {/* 2. INFORMASI AKUN */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[var(--accent)]" />
            <span>Informasi Akun</span>
          </h2>
          {profileNotice && (
            <span className="text-xs font-semibold text-[var(--success)]">{profileNotice}</span>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-secondary)] block">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-primary)] focus:border-[var(--accent)]"
                  placeholder="Nama lengkap"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--text-secondary)] block">
                  Username
                </label>
                <input
                  type="text"
                  value={draftUsername}
                  onChange={(e) => setDraftUsername(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-primary)] focus:border-[var(--accent)]"
                  placeholder="username"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-full border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Batal</span>
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="divide-y divide-[var(--divider)] text-sm">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                <UserIcon className="w-3.5 h-3.5" />
                Nama Lengkap
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">{displayName}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                <Shield className="w-3.5 h-3.5" />
                Username
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">@{username}</span>
            </div>
            {user?.email && (
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                  {user.email}
                </span>
              </div>
            )}
            {joinedDate && (
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" />
                  Tanggal Bergabung
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">{joinedDate}</span>
              </div>
            )}
          </div>
        )}
      </section>
        </>
      )}

      {/* 3. PREFERENSI BELAJAR */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] space-y-5">
        <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
          <Target className="w-4 h-4 text-[var(--accent)]" />
          <span>Preferensi Belajar</span>
        </h2>

        <div className="divide-y divide-[var(--divider)] space-y-4">
          {/* Target Harian & Target JLPT */}
          <div className="pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">Target Belajar Harian</p>
              <p className="text-xs text-[var(--text-secondary)]">Durasi latihan dan level fokus JLPT</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)]">
                {[15, 30, 45, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSetDailyGoal(m)}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      dailyGoalMinutes === m
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
              <select
                value={targetJlpt}
                onChange={(e) => handleSetTargetJlpt(e.target.value)}
                aria-label="Target Level JLPT"
                className="px-3 py-1.5 rounded-full text-xs font-bold bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
              >
                {['N5', 'N4', 'N3', 'N2', 'N1'].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    JLPT {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pengaturan Furigana */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Languages className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">Tampilkan Furigana Global</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tampilkan cara baca hiragana di atas Kanji pada seluruh materi
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleFurigana}
              aria-pressed={furiganaEnabled}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer shrink-0 ${
                furiganaEnabled
                  ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
              }`}
            >
              {furiganaEnabled ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>

          {/* Ukuran Teks Jepang */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">Ukuran Teks Jepang</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Sesuaikan ukuran karakter Kanji &amp; Kana agar nyaman dibaca
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] self-start sm:self-auto">
              {(
                [
                  { id: 'normal', label: 'Normal' },
                  { id: 'large', label: 'Besar' },
                  { id: 'xlarge', label: 'Ekstra Besar' },
                ] as Array<{ id: JapaneseFontSize; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setJpFontSize(opt.id);
                    applyJapaneseFontSize(opt.id);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    jpFontSize === opt.id
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Target Mingguan Kustom */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">Target Aktivitas Mingguan</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Jumlah target poin aktivitas belajar setiap 7 hari
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] self-start sm:self-auto">
              {[30, 50, 75, 100].map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    const next = { ...weeklyGoals, weeklyActivityTarget: target };
                    setWeeklyGoals(next);
                    saveWeeklyGoals(next);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    weeklyGoals.weeklyActivityTarget === target
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {target} poin
                </button>
              ))}
            </div>
          </div>

          {/* Preferensi Tampilan */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Moon className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              ) : (
                <Sun className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              )}
              <div>
                <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">Preferensi Tampilan</p>
                <p className="text-xs text-[var(--text-secondary)]">Pilih mode Silver Mist, Graphite Noir, atau Sistem</p>
              </div>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] self-start sm:self-auto">
              {[
                { id: 'light' as const, label: 'Terang', icon: Sun },
                { id: 'dark' as const, label: 'Gelap', icon: Moon },
                { id: 'system' as const, label: 'Sistem', icon: Monitor },
              ].map((t) => {
                const TIcon = t.icon;
                const active = themePreference === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      if (onChangeThemePreference) onChangeThemePreference(t.id);
                      else if (t.id !== (darkMode ? 'dark' : 'light')) onToggleDarkMode();
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <TIcon className="w-3 h-3" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Panduan Interaktif */}
          <div className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Compass className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">Panduan Interaktif</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Putar ulang tur pengenalan fitur dan navigasi utama ZENORA
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                triggerOnboardingReplay();
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
            >
              Ulangi Tur Panduan
            </button>
          </div>

          {/* Preferensi Notifikasi */}
          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">Notifikasi &amp; Pengingat</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Pengingat ulasan SRS dan pembaruan jadwal belajar
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleUpdateNotifPref('studyReminders', !notifPrefs.studyReminders)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  notifPrefs.studyReminders
                    ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >
                {notifPrefs.studyReminders ? 'Aktif' : 'Nonaktif'}
              </button>
              {browserPermStatus !== 'unsupported' && browserPermStatus !== 'granted' && (
                <button
                  type="button"
                  onClick={handleRequestBrowserPerm}
                  className="px-3 py-1.5 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Izinkan Browser
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. PENGATURAN AKUN */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope']">
            Pengaturan Akun
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {user
              ? 'Sinkronkan progres belajar ke cloud atau kelola sesi akunmu.'
              : 'Masuk dengan Google atau Email untuk mencadangkan progres belajarmu.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSync();
                }}
                disabled={isSyncing}
                className="px-4 py-2 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Cloud'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSignOut();
                }}
                className="px-4 py-2 rounded-full bg-[var(--destructive-bg)] hover:opacity-90 border border-[var(--destructive-border)] text-[var(--destructive)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenAuth();
              }}
              className="px-4 py-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Masuk / Tautkan Akun</span>
            </button>
          )}

          {isAdminMode && onExitAdminMode ? (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onExitAdminMode();
              }}
              className="px-3.5 py-2 rounded-full bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-[var(--accent)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Mode Siswa</span>
            </button>
          ) : (
            onOpenAdminAuth && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenAdminAuth();
                }}
                className="px-3.5 py-2 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Portal Admin</span>
              </button>
            )
          )}
        </div>
      </section>

      {/* 5. PRIVASI & KONTROL DATA */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-shadow)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] font-['Manrope'] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
            <span>Privasi &amp; Kontrol Data</span>
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Ekspor cadangan progres belajarmu atau bersihkan riwayat pencarian lokal di perangkat ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              const payload = {
                exportedAt: new Date().toISOString(),
                displayName,
                username,
                stats,
              };
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `zenora-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="px-4 py-2 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
          >
            Ekspor Data (JSON)
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              localStorage.removeItem('zenora_recent_searches_v1');
              setProfileNotice('Riwayat pencarian lokal berhasil dibersihkan.');
            }}
            className="px-4 py-2 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Bersihkan Riwayat Cari
          </button>
        </div>
      </section>
    </div>
  );
};
