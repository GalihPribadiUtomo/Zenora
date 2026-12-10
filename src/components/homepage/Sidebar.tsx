import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  Briefcase,
  Play,
  BarChart3,
  User as UserIcon,
  Moon,
  Sun,
  Monitor,
  ChevronDown,
  ShieldCheck,
  Lock,
  ChevronRight,
  LogOut,
  GraduationCap,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
} from 'lucide-react';
import { sound } from '../../utils/audio';
import { ThemePreference } from '../../utils/themeService';

export type MainAppTab =
  | 'beranda'
  | 'kana'
  | 'kotoba'
  | 'kanji'
  | 'grammar'
  | 'skills'
  | 'ai-planner'
  | 'ssw'
  | 'latihan'
  | 'analitik'
  | 'profil'
  | 'admin';

interface SidebarProps {
  activeTab: string;
  onNavigateTab: (tab: MainAppTab) => void;
  onOpenAuth: () => void;
  user: any;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  themePreference?: ThemePreference;
  onChangeThemePreference?: (pref: ThemePreference) => void;
  isAdminMode?: boolean;
  isGuest?: boolean;
  onOpenAdminAuth?: () => void;
  onExitAdminMode?: () => void;
}

type GroupId = 'pembelajaran' | 'jlpt-karier' | 'aktivitas' | 'lainnya';

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onNavigateTab,
  user,
  darkMode = true,
  onToggleDarkMode,
  themePreference = darkMode ? 'dark' : 'light',
  onChangeThemePreference,
  isAdminMode = false,
  isGuest = false,
  onOpenAdminAuth,
  onExitAdminMode,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const getInitialOpenGroup = (): GroupId | null => {
    if (['kotoba', 'kana', 'kanji', 'grammar'].includes(activeTab)) return 'pembelajaran';
    if (['skills', 'ssw'].includes(activeTab)) return 'jlpt-karier';
    if (['latihan', 'ai-planner'].includes(activeTab)) return 'aktivitas';
    if (['analitik', 'profil'].includes(activeTab)) return 'lainnya';
    return null;
  };

  const [openGroup, setOpenGroup] = useState<GroupId | null>(getInitialOpenGroup);

  const toggleGroup = (group: GroupId, fallbackTab: MainAppTab) => {
    sound.playClick();
    if (collapsed) {
      setCollapsed(false);
      setOpenGroup(group);
      onNavigateTab(fallbackTab);
      return;
    }
    setOpenGroup((prev) => (prev === group ? null : group));
  };

  const isBeranda = activeTab === 'beranda';
  const isPembelajaran = ['kotoba', 'kana', 'kanji', 'grammar'].includes(activeTab);
  const isJlptKarier = ['skills', 'ssw'].includes(activeTab);
  const isAktivitas = ['latihan', 'ai-planner'].includes(activeTab);
  const isLainnya = ['analitik', 'profil'].includes(activeTab);

  const activeCategoryClass = darkMode
    ? 'relative bg-[var(--bg-elevated)] text-[var(--text-primary)] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-[var(--accent)]'
    : 'relative bg-[#E0E5EA]/75 text-[var(--text-primary)] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-[var(--accent)]';

  const inactiveCategoryClass =
    'text-[var(--sidebar-text)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60';

  const activeSubClass = darkMode
    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-bold'
    : 'bg-[var(--bg-card)] text-[var(--text-primary)] font-bold shadow-2xs';

  const inactiveSubClass =
    'text-[var(--sidebar-text)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50';

  const groups: Array<{
    id: GroupId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    isActive: boolean;
    fallbackTab: MainAppTab;
    items: Array<{
      id: string;
      label: string;
      tab: MainAppTab;
      badge?: string;
    }>;
  }> = [
    {
      id: 'pembelajaran',
      label: 'Pembelajaran',
      icon: BookOpen,
      isActive: isPembelajaran,
      fallbackTab: 'kotoba',
      items: [
        { id: 'minna', label: 'Minna no Nihongo Bab 1–50', tab: 'kotoba' },
        { id: 'kana', label: 'Hiragana & Katakana', tab: 'kana' },
        { id: 'kanji', label: 'Kanji N5 & N4', tab: 'kanji' },
        { id: 'kosakata', label: 'Kosakata', tab: 'kotoba' },
        { id: 'grammar', label: 'Tata Bahasa N5–N1', tab: 'grammar' },
      ],
    },
    {
      id: 'jlpt-karier',
      label: 'JLPT & Karier',
      icon: GraduationCap,
      isActive: isJlptKarier,
      fallbackTab: 'skills',
      items: [
        { id: 'skills', label: 'Skill & Bank JLPT', tab: 'skills' },
        { id: 'ssw', label: 'SSW', tab: 'ssw', badge: 'Tokutei' },
      ],
    },
    {
      id: 'aktivitas',
      label: 'Aktivitas Belajar',
      icon: Play,
      isActive: isAktivitas,
      fallbackTab: 'latihan',
      items: [
        { id: 'latihan', label: 'Latihan', tab: 'latihan' },
        { id: 'ai-planner', label: 'Tutor & Rencana', tab: 'ai-planner' },
      ],
    },
    {
      id: 'lainnya',
      label: 'Lainnya',
      icon: Layers,
      isActive: isLainnya,
      fallbackTab: 'analitik',
      items: [
        { id: 'analitik', label: 'Analitik', tab: 'analitik' },
        { id: 'profil', label: 'Profil', tab: 'profil' },
        { id: 'pengaturan', label: 'Pengaturan', tab: 'profil' },
      ],
    },
  ];

  return (
    <aside
      className={`${
        collapsed ? 'w-[76px]' : 'w-60 xl:w-64'
      } shrink-0 h-screen sticky top-0 flex flex-col justify-between bg-[var(--bg-sidebar)] border-r border-[var(--border)] p-3.5 z-40 select-none overflow-y-auto transition-all duration-200`}
    >
      {/* Top Section: Brand + Simplified Menu */}
      <div className="space-y-5">
        {/* Brand Logo + Desktop Collapse Button */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-1.5 py-1`}>
          <div
            onClick={() => {
              sound.playClick();
              onNavigateTab('beranda');
            }}
            className="flex items-center gap-2.5 cursor-pointer group min-w-0"
            title="ZENORA — Beranda"
          >
            <div className="w-9 h-9 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs group-hover:scale-105 transition-transform flex items-center justify-center shrink-0">
              <span className="font-black text-lg font-['Manrope']">Z</span>
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-base font-black tracking-wide text-[var(--text-primary)] font-['Manrope'] leading-tight truncate">
                  ZENORA
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] font-medium tracking-tight truncate">
                  Japanese Learning
                </span>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden lg:flex p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60 transition-colors cursor-pointer"
              title="Ciutkan Sidebar"
              aria-label="Ciutkan Sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="hidden lg:flex justify-center">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60 transition-colors cursor-pointer"
              title="Perluas Sidebar"
              aria-label="Perluas Sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Admin Mode Active Badge */}
        {isAdminMode && !collapsed && (
          <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--success)]" />
              <span className="text-xs font-black tracking-wider text-[var(--text-primary)] font-['Manrope']">
                MODE ADMIN
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onExitAdminMode?.();
              }}
              className="text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer"
              title="Kembali ke Mode Siswa"
            >
              <LogOut className="w-3 h-3" />
              <span>Keluar</span>
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav className="space-y-1">
          {/* 1. Dashboard -> Beranda */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigateTab('beranda');
            }}
            title="Beranda"
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
            } py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer ${
              isBeranda ? activeCategoryClass : inactiveCategoryClass
            }`}
          >
            <Home
              className={`w-[18px] h-[18px] shrink-0 ${
                isBeranda ? 'text-[var(--accent)]' : 'text-[var(--sidebar-text)]'
              }`}
            />
            {!collapsed && <span>Beranda</span>}
          </button>

          {/* Collapsible Category Groups */}
          {groups.map((group) => {
            const Icon = group.icon;
            const isOpen = !collapsed && openGroup === group.id;
            return (
              <div key={group.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id, group.fallbackTab)}
                  title={group.label}
                  className={`w-full flex items-center ${
                    collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                  } py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer ${
                    group.isActive ? activeCategoryClass : inactiveCategoryClass
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        group.isActive ? 'text-[var(--accent)]' : 'text-[var(--sidebar-text)]'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{group.label}</span>}
                  </div>
                  {!collapsed && (
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </button>

                {isOpen && (
                  <div className="pl-3 pr-1 py-1 space-y-0.5 ml-4 border-l border-[var(--border)]">
                    {group.items.map((item) => {
                      const itemActive = activeTab === item.tab && item.id !== 'pengaturan';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            onNavigateTab(item.tab);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                            itemActive ? activeSubClass : inactiveSubClass
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Admin & CMS Console */}
          {isAdminMode && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onNavigateTab('admin');
              }}
              title="Admin & CMS"
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
              } py-2.5 rounded-xl font-bold text-sm transition-colors cursor-pointer ${
                activeTab === 'admin' ? activeCategoryClass : inactiveCategoryClass
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-[18px] h-[18px] shrink-0 text-[var(--accent)]" />
                {!collapsed && <span>Admin & CMS</span>}
              </div>
            </button>
          )}
        </nav>
      </div>

      {/* Bottom Section: Admin Entry & Compact Theme Switcher */}
      <div className="space-y-3 pt-3 border-t border-[var(--divider)]">
        {!isAdminMode && !isGuest && !collapsed && (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenAdminAuth?.();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60 transition-colors cursor-pointer"
            title="Masuk sebagai Administrator atau Instruktur"
          >
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" />
              <span>Portal Staf & Admin</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          </button>
        )}

        {collapsed ? (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              if (onChangeThemePreference) {
                onChangeThemePreference(darkMode ? 'light' : 'dark');
              } else {
                onToggleDarkMode?.();
              }
            }}
            title={darkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            className="w-full flex items-center justify-center p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer"
          >
            {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        ) : (
          <div className="p-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border)]">
            <div className="grid grid-cols-3 gap-1">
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
                      else if (t.id !== (darkMode ? 'dark' : 'light')) onToggleDarkMode?.();
                    }}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-2xs'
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
        )}

        {!collapsed && (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigateTab('profil');
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-[var(--bg-card)]/60 transition-colors cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center text-xs font-black shrink-0">
              {user?.email ? user.email.charAt(0).toUpperCase() : 'Z'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Mode Tamu'}
              </div>
              <div className="text-[10px] text-[var(--text-secondary)] truncate">
                {user ? 'Akun Terhubung' : 'Progres Lokal'}
              </div>
            </div>
            <Settings className="w-3.5 h-3.5 text-[var(--text-secondary)] shrink-0" />
          </button>
        )}
      </div>
    </aside>
  );
};
