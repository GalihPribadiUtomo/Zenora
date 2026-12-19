import React, { useState, useEffect } from 'react';
import {
  Search,
  Bell,
  Volume2,
  VolumeX,
  Menu,
  ShieldCheck,
} from 'lucide-react';
import {
  sound,
  getSpeechRatePreset,
  setSpeechRatePreset,
  SPEECH_RATE_CHANGED_EVENT,
  SpeechSpeedPreset,
} from '../../utils/audio';
import { showToast } from '../../utils/toastService';
import { NotificationCenterDropdown } from '../NotificationCenterDropdown';
import { getUnreadCount } from '../../utils/notificationService';
import {
  getStoredFuriganaPreference,
  applyFuriganaPreference,
  FURIGANA_CHANGED_EVENT,
} from '../../utils/furiganaService';

interface TopNavigationProps {
  onOpenSearch: () => void;
  onOpenAuth: () => void;
  onNavigateToProfile?: () => void;
  user: any;
  displayName?: string;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  isSyncing?: boolean;
  onOpenMobileMenu?: () => void;
  streakDays?: number;
  isAdminMode?: boolean;
  onNavigateToAdmin?: () => void;
  onNavigate?: (tab: any, params?: any) => void;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  onOpenSearch,
  onOpenAuth,
  onNavigateToProfile,
  user,
  displayName,
  soundEnabled,
  setSoundEnabled,
  onOpenMobileMenu,
  isAdminMode = false,
  onNavigateToAdmin,
  onNavigate,
}) => {
  const [showFurigana, setShowFurigana] = useState<boolean>(() => getStoredFuriganaPreference());
  const [speechSpeed, setSpeechSpeed] = useState<SpeechSpeedPreset>(() => getSpeechRatePreset());
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(() => getUnreadCount(user?.id));

  useEffect(() => {
    const onSpeedChanged = (e: Event) => {
      const next = (e as CustomEvent<SpeechSpeedPreset>).detail;
      if (next === 0.75 || next === 1.0) setSpeechSpeed(next);
    };
    window.addEventListener(SPEECH_RATE_CHANGED_EVENT, onSpeedChanged);
    return () => window.removeEventListener(SPEECH_RATE_CHANGED_EVENT, onSpeedChanged);
  }, []);

  useEffect(() => {
    const updateCount = () => {
      setUnreadCount(getUnreadCount(user?.id));
    };
    updateCount();
    window.addEventListener('zenora-notifications-changed', updateCount);
    return () => window.removeEventListener('zenora-notifications-changed', updateCount);
  }, [user?.id]);

  useEffect(() => {
    applyFuriganaPreference(showFurigana);
  }, [showFurigana]);

  useEffect(() => {
    const onFuriganaChanged = (e: Event) => {
      const next = (e as CustomEvent<boolean>).detail;
      if (typeof next === 'boolean' && next !== showFurigana) {
        setShowFurigana(next);
      }
    };
    window.addEventListener(FURIGANA_CHANGED_EVENT, onFuriganaChanged);
    return () => window.removeEventListener(FURIGANA_CHANGED_EVENT, onFuriganaChanged);
  }, [showFurigana]);

  return (
    <header className="sticky top-0 z-30 w-full h-[76px] px-3 sm:px-6 lg:px-8 flex items-center bg-[var(--bg-header)] border-b border-[var(--border)] transition-colors duration-200">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-2 sm:gap-3">
        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden shrink-0">
          <button
            type="button"
            data-tour="mobile-menu-trigger"
            onClick={() => {
              sound.playClick();
              onOpenMobileMenu?.();
            }}
            className="p-2 rounded-xl bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            aria-label="Buka Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="hidden sm:inline text-sm font-black tracking-wider text-[var(--text-primary)] font-['Manrope']">
            ZENORA
          </span>
        </div>

        {/* Left-to-Center Search Bar */}
        <div className="flex-1 min-w-[72px] max-w-xl">
          <button
            type="button"
            data-tour="topbar-search"
            onClick={() => {
              sound.playClick();
              onOpenSearch();
            }}
            className="w-full group cursor-pointer flex items-center justify-between px-2.5 sm:px-4 py-2 rounded-full bg-[var(--bg-card)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] focus:outline-none focus:border-[var(--accent)] transition-colors"
          >
            <span className="flex items-center gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)] min-w-0">
              <Search className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
              <span className="hidden sm:inline truncate">Cari materi, kosakata, atau kanji...</span>
              <span className="sm:hidden truncate">Cari...</span>
            </span>

            <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-[var(--bg-card)] text-[var(--text-secondary)] text-[11px] font-mono border border-[var(--border)]">
              Ctrl + K
            </kbd>
          </button>
        </div>

        {/* Right: Furigana ON/OFF, Audio Toggle, Notification Bell, User Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowFurigana(!showFurigana);
            }}
            className={`px-2.5 sm:px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
              showFurigana
                ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-foreground)]'
                : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            title={showFurigana ? 'Sembunyikan Furigana' : 'Tampilkan Furigana'}
            aria-label="Toggle Furigana"
          >
            <span className="kanji-font text-xs leading-none">[あ]</span>
            <span className="hidden md:inline">{showFurigana ? 'Furigana ON' : 'Furigana OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              const next: SpeechSpeedPreset = speechSpeed === 1.0 ? 0.75 : 1.0;
              setSpeechSpeed(next);
              setSpeechRatePreset(next);
              showToast(`Kecepatan pelafalan: ${next === 0.75 ? '0.75x (Pelan)' : '1.0x (Normal)'}`, 'info');
            }}
            className={`hidden sm:inline-flex px-2.5 py-2 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
              speechSpeed === 0.75
                ? 'bg-[var(--accent-soft)] border-[var(--accent)]/40 text-[var(--accent)]'
                : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            title="Kecepatan Pelafalan Jepang (0.75x Pelan / 1.0x Normal)"
            aria-label="Kecepatan Audio"
          >
            {speechSpeed === 0.75 ? '0.75x' : '1.0x'}
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) sound.playCorrect();
            }}
            className="p-2.5 rounded-xl bg-[var(--bg-card)] hover:bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-primary)] transition-colors cursor-pointer"
            title={soundEnabled ? 'Matikan Suara Audio' : 'Aktifkan Suara Audio'}
            aria-label="Toggle Audio"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4 text-[var(--text-secondary)]" />
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setIsNotificationOpen(!isNotificationOpen);
              }}
              className={`relative p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isNotificationOpen
                  ? 'bg-[var(--surface-secondary)] border-[var(--accent)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-card)] hover:bg-[var(--surface-secondary)] border-[var(--border)] text-[var(--text-primary)]'
              }`}
              title="Notifikasi"
              aria-label="Pusat Notifikasi"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D66C72] text-white text-[10px] font-bold flex items-center justify-center border border-[var(--bg-header)]">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <NotificationCenterDropdown
              isOpen={isNotificationOpen}
              onClose={() => setIsNotificationOpen(false)}
              userId={user?.id}
              onNavigate={onNavigate}
              onOpenSettings={onNavigateToProfile}
            />
          </div>

          {isAdminMode && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onNavigateToAdmin?.();
              }}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 text-[var(--accent)] text-xs font-bold cursor-pointer"
              title="Buka Konsol Administrator"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>CMS</span>
            </button>
          )}

          <button
            type="button"
            data-tour="topbar-profile"
            onClick={() => {
              sound.playClick();
              if (onNavigateToProfile) onNavigateToProfile();
              else onOpenAuth();
            }}
            className="flex items-center justify-center p-0.5 rounded-full bg-[var(--bg-card)] hover:ring-2 hover:ring-[var(--accent)]/40 border border-[var(--border)] transition-all cursor-pointer"
            title={user ? `${user.email?.split('@')[0] || 'Profil'} — Buka Profil` : 'Masuk / Daftar Akun'}
          >
            <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-bold text-xs">
              {displayName
                ? displayName.charAt(0).toUpperCase()
                : user?.email
                ? user.email.charAt(0).toUpperCase()
                : 'S'}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
