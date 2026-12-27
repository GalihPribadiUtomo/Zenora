import React, { useEffect, useState } from 'react';
import {
  Home,
  BookOpen,
  Play,
  BarChart3,
  User as UserIcon,
  Moon,
  Sun,
  Monitor,
  ChevronDown,
  ShieldCheck,
  Lock,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  GraduationCap,
  Settings,
  Search,
  X,
  HelpCircle,
} from 'lucide-react';
import { sound } from '../../utils/audio';
import { ThemePreference } from '../../utils/themeService';
import { triggerOnboardingReplay } from '../../utils/onboardingService';
import { ZenoraLogo } from '../common/ZenoraLogo';

export type MainAppTab =
  | 'beranda'
  | 'kana'
  | 'kotoba'
  | 'kanji'
  | 'grammar'
  | 'skills'
  | 'ai-planner'
  | 'interview'
  | 'ssw'
  | 'latihan'
  | 'analitik'
  | 'profil'
  | 'pengaturan'
  | 'admin';

interface SidebarProps {
  activeTab: string;
  onNavigateTab: (tab: MainAppTab) => void;
  onNavigateSmartReview?: () => void;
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
  onOpenHelp?: () => void;
  isMobileDrawer?: boolean;
}

const SIDEBAR_COLLAPSED_KEY = 'zenora_sidebar_collapsed_v1';
const SIDEBAR_OPEN_GROUP_KEY = 'zenora_sidebar_open_group_v1';

type GroupId = 'pembelajaran' | 'jlpt-karier' | 'aktivitas';

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onNavigateTab,
  onNavigateSmartReview,
  darkMode = true,
  onToggleDarkMode,
  themePreference = darkMode ? 'dark' : 'light',
  onChangeThemePreference,
  isAdminMode = false,
  isGuest = false,
  onOpenAdminAuth,
  onExitAdminMode,
  onOpenHelp,
  isMobileDrawer = false,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
  });
  const [menuQuery, setMenuQuery] = useState('');

  const isCollapsed = !isMobileDrawer && collapsed;

  const getGroupForTab = (tab: string): GroupId | null => {
    if (['kotoba', 'kana', 'kanji', 'grammar'].includes(tab)) return 'pembelajaran';
    if (['skills', 'ssw'].includes(tab)) return 'jlpt-karier';
    if (['latihan', 'ai-planner', 'interview'].includes(tab)) return 'aktivitas';
    return null;
  };

  const [openGroup, setOpenGroup] = useState<GroupId | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(SIDEBAR_OPEN_GROUP_KEY);
      if (saved === 'none') return null;
      if (saved === 'pembelajaran' || saved === 'jlpt-karier' || saved === 'aktivitas') {
        return saved;
      }
    }
    return getGroupForTab(activeTab);
  });

  const handleSetCollapsed = (next: boolean) => {
    setCollapsed(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
    }
  };

  const toggleGroup = (group: GroupId, fallbackTab: MainAppTab) => {
    sound.playClick();
    if (isCollapsed) {
      handleSetCollapsed(false);
      setOpenGroup(group);
      if (typeof window !== 'undefined') {
        localStorage.setItem(SIDEBAR_OPEN_GROUP_KEY, group);
      }
      onNavigateTab(fallbackTab);
      return;
    }
    setOpenGroup((prev) => {
      const next = prev === group ? null : group;
      if (typeof window !== 'undefined') {
        localStorage.setItem(SIDEBAR_OPEN_GROUP_KEY, next ?? 'none');
      }
      return next;
    });
  };

  const cycleTheme = () => {
    sound.playClick();
    const order: ThemePreference[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(themePreference) + 1) % order.length];
    if (onChangeThemePreference) {
      onChangeThemePreference(next);
    } else if (onToggleDarkMode) {
      onToggleDarkMode();
    }
  };

  const isBeranda = activeTab === 'beranda';
  const isPembelajaran = ['kotoba', 'kana', 'kanji', 'grammar'].includes(activeTab);
  const isJlptKarier = ['skills', 'ssw'].includes(activeTab);
  const isAktivitas = ['latihan', 'ai-planner', 'interview'].includes(activeTab);
  const isAnalitik = activeTab === 'analitik';
  const isProfil = activeTab === 'profil';
  const isPengaturan = activeTab === 'pengaturan';

  const activeCategoryClass = darkMode
    ? 'relative bg-[var(--bg-elevated)] text-[var(--text-primary)] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-[var(--accent)]'
    : 'relative bg-[#E0E5EA]/80 text-[var(--text-primary)] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-[var(--accent)]';

  const inactiveCategoryClass =
    'text-[var(--sidebar-text)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60';

  const activeSubClass = darkMode
    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold'
    : 'bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-2xs';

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
        { id: 'minna', label: 'Minna & Kosakata', tab: 'kotoba' },
        { id: 'kana', label: 'Hiragana & Katakana', tab: 'kana' },
        { id: 'kanji', label: 'Kanji N5–N1', tab: 'kanji' },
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
      label: 'Aktivitas',
      icon: Play,
      isActive: isAktivitas,
      fallbackTab: 'latihan',
      items: [
        { id: 'latihan', label: 'Latihan', tab: 'latihan' },
        { id: 'smart-review', label: 'Smart Review', tab: 'latihan', badge: 'SRS' },
        { id: 'ai-planner', label: 'Tutor & Rencana', tab: 'ai-planner' },
        { id: 'interview', label: 'Wawancara AI', tab: 'interview' },
      ],
    },
  ];

  const searchableNavItems: Array<{ id: string; label: string; group: string; tab: MainAppTab }> = [
    { id: 'beranda', label: 'Beranda', group: 'Utama', tab: 'beranda' },
    ...groups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.label }))),
    { id: 'analitik', label: 'Analitik', group: 'Utama', tab: 'analitik' },
    { id: 'profil', label: 'Profil', group: 'Akun', tab: 'profil' },
    { id: 'pengaturan', label: 'Pengaturan', group: 'Akun', tab: 'pengaturan' },
  ];

  const normalizedQuery = menuQuery.trim().toLowerCase();
  const filteredNavItems = normalizedQuery
    ? searchableNavItems.filter(
        (item) =>
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.group.toLowerCase().includes(normalizedQuery)
      )
    : [];

  return (
    <aside
      data-collapsed={isCollapsed}
      className={`${
        isCollapsed ? 'w-[72px]' : 'w-[236px]'
      } shrink-0 h-screen sticky top-0 flex flex-col justify-between bg-[var(--bg-sidebar)] border-r border-[var(--border)] px-3 py-4 z-40 select-none overflow-y-auto transition-all duration-200`}
    >
      {/* Top Section: Brand + Navigation */}
      <div className="space-y-4">
        {/* Brand Header */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-1`}>
          <div
            onClick={() => {
              sound.playClick();
              onNavigateTab('beranda');
            }}
            className="flex items-center gap-2.5 cursor-pointer group min-w-0"
            title="ZENORA — Beranda"
          >
            <ZenoraLogo
              size="sm"
              className="shadow-xs group-hover:scale-105 transition-transform"
            />
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-black tracking-wide text-[var(--text-primary)] font-['Manrope'] leading-tight truncate">
                  ZENORA
                </span>
                <span className="text-[10px] text-[var(--text-secondary)] font-medium leading-tight truncate">
                  Japanese Learning
                </span>
              </div>
            )}
          </div>

          {!isCollapsed && !isMobileDrawer && (
            <button
              type="button"
              onClick={() => handleSetCollapsed(true)}
              className="hidden lg:flex w-6 h-6 items-center justify-center rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Ciutkan Sidebar"
              aria-label="Ciutkan Sidebar"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Navigation Search (Expanded only) */}
        {!isCollapsed && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={menuQuery}
              onChange={(e) => setMenuQuery(e.target.value)}
              placeholder="Cari menu..."
              aria-label="Cari menu navigasi"
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
            {menuQuery && (
              <button
                type="button"
                onClick={() => setMenuQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Hapus pencarian menu"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {/* Admin Mode Active Badge */}
        {isAdminMode && !isCollapsed && (
          <div className="p-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--success)]" />
              <span className="text-[11px] font-bold text-[var(--text-primary)]">MODE ADMIN</span>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onExitAdminMode?.();
              }}
              className="text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Keluar</span>
            </button>
          </div>
        )}

        {/* Primary Menu Categories */}
        {normalizedQuery && !isCollapsed ? (
          <nav className="space-y-1" aria-label="Hasil pencarian menu">
            {filteredNavItems.length > 0 ? (
              filteredNavItems.map((item) => {
                const active = activeTab === item.tab;
                return (
                  <button
                    key={`search-${item.id}`}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      sound.playClick();
                      setMenuQuery('');
                      if (item.id === 'smart-review' && onNavigateSmartReview) {
                        onNavigateSmartReview();
                      } else {
                        onNavigateTab(item.tab);
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                      active ? activeCategoryClass : inactiveCategoryClass
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="text-[10px] font-medium text-[var(--text-muted)] shrink-0">
                      {item.group}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-4 text-xs text-[var(--text-muted)] text-center">
                Menu tidak ditemukan
              </p>
            )}
          </nav>
        ) : (
        <nav className="space-y-1">
          <button
            type="button"
            aria-current={isBeranda ? 'page' : undefined}
            onClick={() => {
              sound.playClick();
              onNavigateTab('beranda');
            }}
            title="Beranda"
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
            } py-2 rounded-xl font-semibold text-[13px] transition-colors cursor-pointer ${
              isBeranda ? activeCategoryClass : inactiveCategoryClass
            }`}
          >
            <Home
              className={`w-4 h-4 shrink-0 ${
                isBeranda ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
              }`}
            />
            {!isCollapsed && <span>Beranda</span>}
          </button>

          {groups.map((group) => {
            const Icon = group.icon;
            const isOpen = !isCollapsed && openGroup === group.id;
            return (
              <div key={group.id} className="space-y-0.5">
                <button
                  type="button"
                  data-tour={
                    group.id === 'pembelajaran'
                      ? 'nav-pembelajaran'
                      : group.id === 'aktivitas'
                      ? 'nav-aktivitas'
                      : undefined
                  }
                  aria-expanded={isOpen}
                  onClick={() => toggleGroup(group.id, group.fallbackTab)}
                  title={group.label}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                  } py-2 rounded-xl font-semibold text-[13px] transition-colors cursor-pointer ${
                    group.isActive ? activeCategoryClass : inactiveCategoryClass
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        group.isActive ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{group.label}</span>}
                  </div>
                  {!isCollapsed && (
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pl-3 pr-1 py-1 space-y-0.5 ml-4 border-l border-[var(--border)]">
                      {group.items.map((item) => {
                        const itemActive = activeTab === item.tab;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-current={itemActive ? 'page' : undefined}
                            onClick={() => {
                              sound.playClick();
                              if (item.id === 'smart-review' && onNavigateSmartReview) {
                                onNavigateSmartReview();
                              } else {
                                onNavigateTab(item.tab);
                              }
                            }}
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                              itemActive ? activeSubClass : inactiveSubClass
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                            {item.badge && (
                              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            aria-current={isAnalitik ? 'page' : undefined}
            onClick={() => {
              sound.playClick();
              onNavigateTab('analitik');
            }}
            title="Analitik"
            className={`w-full flex items-center ${
              isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
            } py-2 rounded-xl font-semibold text-[13px] transition-colors cursor-pointer ${
              isAnalitik ? activeCategoryClass : inactiveCategoryClass
            }`}
          >
            <BarChart3
              className={`w-4 h-4 shrink-0 ${
                isAnalitik ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
              }`}
            />
            {!isCollapsed && <span>Analitik</span>}
          </button>

          {isAdminMode && (
            <button
              type="button"
              aria-current={activeTab === 'admin' ? 'page' : undefined}
              onClick={() => {
                sound.playClick();
                onNavigateTab('admin');
              }}
              title="Admin & CMS"
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
              } py-2 rounded-xl font-semibold text-[13px] transition-colors cursor-pointer ${
                activeTab === 'admin' ? activeCategoryClass : inactiveCategoryClass
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-[var(--accent)]" />
              {!isCollapsed && <span>Admin & CMS</span>}
            </button>
          )}
        </nav>
        )}
      </div>

      {/* Bottom Section: Tema Tampilan, Bantuan, Profil, Pengaturan, Collapse */}
      <div className="space-y-1 pt-3 border-t border-[var(--divider)]">
        {/* Tema Tampilan Row */}
        <button
          type="button"
          onClick={cycleTheme}
          title="Ganti Tema (Terang / Gelap / Sistem)"
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
          } py-2 rounded-xl text-xs font-medium text-[var(--sidebar-text)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60 transition-colors cursor-pointer`}
        >
          <span className="flex items-center gap-2.5">
            {themePreference === 'system' ? (
              <Monitor className="w-4 h-4 shrink-0" />
            ) : darkMode ? (
              <Moon className="w-4 h-4 shrink-0" />
            ) : (
              <Sun className="w-4 h-4 shrink-0" />
            )}
            {!isCollapsed && <span>Tema Tampilan</span>}
          </span>
          {!isCollapsed && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
              {themePreference === 'system' ? 'Sistem' : darkMode ? 'Gelap' : 'Terang'}
            </span>
          )}
        </button>

        {/* Bantuan / Contextual Help */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            if (onOpenHelp) {
              onOpenHelp();
            } else {
              onNavigateTab('beranda');
              triggerOnboardingReplay();
            }
          }}
          title="Bantuan & Panduan Halaman"
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
          } py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${inactiveCategoryClass}`}
        >
          <HelpCircle className="w-4 h-4 shrink-0 text-[var(--sidebar-text)]" />
          {!isCollapsed && <span>Bantuan</span>}
        </button>

        {/* Profil */}
        <button
          type="button"
          aria-current={isProfil ? 'page' : undefined}
          onClick={() => {
            sound.playClick();
            onNavigateTab('profil');
          }}
          title="Profil"
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
          } py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            isProfil ? activeCategoryClass : inactiveCategoryClass
          }`}
        >
          <UserIcon
            className={`w-4 h-4 shrink-0 ${
              isProfil ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
            }`}
          />
          {!isCollapsed && <span>Profil</span>}
        </button>

        {/* Pengaturan (+ discrete Admin lock trigger) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-current={isPengaturan ? 'page' : undefined}
            onClick={() => {
              sound.playClick();
              onNavigateTab('pengaturan');
            }}
            title="Pengaturan"
            className={`flex-1 flex items-center ${
              isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              isPengaturan ? activeCategoryClass : inactiveCategoryClass
            }`}
          >
            <Settings
              className={`w-4 h-4 shrink-0 ${
                isPengaturan ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
              }`}
            />
            {!isCollapsed && <span>Pengaturan</span>}
          </button>
          {!isAdminMode && !isGuest && !isCollapsed && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenAdminAuth?.();
              }}
              title="Portal Staf & Admin"
              aria-label="Portal Staf & Admin"
              className="p-2 rounded-xl text-[var(--text-secondary)]/60 hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Collapse / Expand Toggle at Bottom */}
        {!isMobileDrawer && (
          <button
            type="button"
            onClick={() => handleSetCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
            className="hidden lg:flex w-full items-center justify-center py-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60 transition-colors cursor-pointer"
            aria-label={isCollapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
          >
            {isCollapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
          </button>
        )}
      </div>
    </aside>
  );
};
