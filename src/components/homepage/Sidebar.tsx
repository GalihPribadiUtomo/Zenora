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
  | 'pengaturan'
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

type GroupId = 'pembelajaran' | 'jlpt-karier' | 'aktivitas';

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onNavigateTab,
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

  const getGroupForTab = (tab: string): GroupId | null => {
    if (['kotoba', 'kana', 'kanji', 'grammar'].includes(tab)) return 'pembelajaran';
    if (['skills', 'ssw'].includes(tab)) return 'jlpt-karier';
    if (['latihan', 'ai-planner'].includes(tab)) return 'aktivitas';
    return null;
  };

  const [openGroup, setOpenGroup] = useState<GroupId | null>(() => getGroupForTab(activeTab));

  useEffect(() => {
    const matched = getGroupForTab(activeTab);
    if (matched) {
      setOpenGroup(matched);
    }
  }, [activeTab]);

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
  const isAktivitas = ['latihan', 'ai-planner'].includes(activeTab);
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
        { id: 'kanji', label: 'Kanji N5 & N4', tab: 'kanji' },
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
        { id: 'ai-planner', label: 'Tutor & Rencana', tab: 'ai-planner' },
      ],
    },
  ];

  return (
    <aside
      className={`${
        collapsed ? 'w-[72px]' : 'w-[248px]'
      } shrink-0 h-screen sticky top-0 flex flex-col justify-between bg-[var(--bg-sidebar)] border-r border-[var(--border)] px-3 py-4 z-40 select-none overflow-y-auto transition-all duration-200`}
    >
      {/* Top Section: Brand + Navigation */}
      <div className="space-y-5">
        {/* Brand Header */}
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-1`}>
          <div
            onClick={() => {
              sound.playClick();
              onNavigateTab('beranda');
            }}
            className="flex items-center gap-2.5 cursor-pointer group min-w-0"
            title="ZENORA — Beranda"
          >
            <div className="w-8 h-8 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs group-hover:scale-105 transition-transform flex items-center justify-center shrink-0">
              <span className="font-black text-base font-['Manrope']">Z</span>
            </div>
            {!collapsed && (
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

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden lg:flex w-6 h-6 items-center justify-center rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Ciutkan Sidebar"
              aria-label="Ciutkan Sidebar"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Admin Mode Active Badge */}
        {isAdminMode && !collapsed && (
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
        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigateTab('beranda');
            }}
            title="Beranda"
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-3 px-3'
            } py-2 rounded-xl font-semibold text-[13px] transition-colors cursor-pointer ${
              isBeranda ? activeCategoryClass : inactiveCategoryClass
            }`}
          >
            <Home
              className={`w-4 h-4 shrink-0 ${
                isBeranda ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
              }`}
            />
            {!collapsed && <span>Beranda</span>}
          </button>

          {groups.map((group) => {
            const Icon = group.icon;
            const isOpen = !collapsed && openGroup === group.id;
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
                  onClick={() => toggleGroup(group.id, group.fallbackTab)}
                  title={group.label}
                  className={`w-full flex items-center ${
                    collapsed ? 'justify-center px-2' : 'justify-between px-3'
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
                    {!collapsed && <span className="truncate">{group.label}</span>}
                  </div>
                  {!collapsed && (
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
                            onClick={() => {
                              sound.playClick();
                              onNavigateTab(item.tab);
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
            onClick={() => {
              sound.playClick();
              onNavigateTab('analitik');
            }}
            title="Analitik"
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-3 px-3'
            } py-2 rounded-xl font-semibold text-[13px] transition-colors cursor-pointer ${
              isAnalitik ? activeCategoryClass : inactiveCategoryClass
            }`}
          >
            <BarChart3
              className={`w-4 h-4 shrink-0 ${
                isAnalitik ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
              }`}
            />
            {!collapsed && <span>Analitik</span>}
          </button>

          {isAdminMode && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onNavigateTab('admin');
              }}
              title="Admin & CMS"
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-2' : 'gap-3 px-3'
              } py-2 rounded-xl font-semibold text-[13px] transition-colors cursor-pointer ${
                activeTab === 'admin' ? activeCategoryClass : inactiveCategoryClass
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-[var(--accent)]" />
              {!collapsed && <span>Admin & CMS</span>}
            </button>
          )}
        </nav>
      </div>

      {/* Bottom Section: Tema Tampilan, Profil, Pengaturan, Collapse */}
      <div className="space-y-1 pt-3 border-t border-[var(--divider)]">
        {/* Tema Tampilan Row */}
        <button
          type="button"
          onClick={cycleTheme}
          title="Ganti Tema (Terang / Gelap / Sistem)"
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-2' : 'justify-between px-3'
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
            {!collapsed && <span>Tema Tampilan</span>}
          </span>
          {!collapsed && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
              {themePreference === 'system' ? 'Sistem' : darkMode ? 'Gelap' : 'Terang'}
            </span>
          )}
        </button>

        {/* Profil */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onNavigateTab('profil');
          }}
          title="Profil"
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
          } py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            isProfil ? activeCategoryClass : inactiveCategoryClass
          }`}
        >
          <UserIcon
            className={`w-4 h-4 shrink-0 ${
              isProfil ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
            }`}
          />
          {!collapsed && <span>Profil</span>}
        </button>

        {/* Pengaturan (+ discrete Admin lock trigger) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigateTab('pengaturan');
            }}
            title="Pengaturan"
            className={`flex-1 flex items-center ${
              collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
            } py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              isPengaturan ? activeCategoryClass : inactiveCategoryClass
            }`}
          >
            <Settings
              className={`w-4 h-4 shrink-0 ${
                isPengaturan ? 'text-[var(--text-primary)]' : 'text-[var(--sidebar-text)]'
              }`}
            />
            {!collapsed && <span>Pengaturan</span>}
          </button>
          {!isAdminMode && !isGuest && !collapsed && (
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
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
          className="hidden lg:flex w-full items-center justify-center py-1.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60 transition-colors cursor-pointer"
          aria-label={collapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
        >
          {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
