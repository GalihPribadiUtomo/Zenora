import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { Sidebar } from './components/homepage/Sidebar';
import { TopNavigation } from './components/homepage/TopNavigation';
import { HomeDashboard } from './components/HomeDashboard';
import { InviteGateScreen } from './components/InviteGateScreen';
import { AdminAuthModal } from './components/admin/AdminAuthModal';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastHost } from './components/common/ToastHost';
import { OnboardingTour, OnboardingPhase, getOrderedTourSteps } from './components/common/OnboardingTour';
import { ContextualHelpModal } from './components/common/ContextualHelpModal';
import { ZenoraLogo } from './components/common/ZenoraLogo';
import { showToast } from './utils/toastService';
import {
  getOnboardingStatus,
  loadTutorialState,
  saveOnboardingStatus,
  ONBOARDING_REPLAY_EVENT,
} from './utils/onboardingService';

const KanjiModal = lazy(() => import('./components/KanjiModal').then((m) => ({ default: m.KanjiModal })));
const SearchModal = lazy(() => import('./components/SearchModal').then((m) => ({ default: m.SearchModal })));
const AuthModal = lazy(() => import('./components/AuthModal').then((m) => ({ default: m.AuthModal })));

const KotobaSection = lazy(() => import('./components/KotobaSection').then((m) => ({ default: m.KotobaSection })));
const KanjiSection = lazy(() => import('./components/KanjiSection').then((m) => ({ default: m.KanjiSection })));
const GrammarCenterSection = lazy(() => import('./components/GrammarCenterSection').then((m) => ({ default: m.GrammarCenterSection })));
const SkillCentersSection = lazy(() => import('./components/SkillCentersSection').then((m) => ({ default: m.SkillCentersSection })));
const AiPlannerSection = lazy(() => import('./components/AiPlannerSection').then((m) => ({ default: m.AiPlannerSection })));
const InterviewSimulatorSection = lazy(() => import('./components/InterviewSimulatorSection').then((m) => ({ default: m.InterviewSimulatorSection })));
const PracticeSection = lazy(() => import('./components/PracticeSection').then((m) => ({ default: m.PracticeSection })));
const AnalyticsSection = lazy(() => import('./components/AnalyticsSection').then((m) => ({ default: m.AnalyticsSection })));
const ProfileSection = lazy(() => import('./components/ProfileSection').then((m) => ({ default: m.ProfileSection })));
const KanaSection = lazy(() => import('./components/KanaSection').then((m) => ({ default: m.KanaSection })));
const SswSection = lazy(() => import('./components/SswSection').then((m) => ({ default: m.SswSection })));
const AdminSection = lazy(() => import('./components/admin/AdminSection').then((m) => ({ default: m.AdminSection })));
import { isAdminAuthenticated, setAdminAuthenticated, verifyAdminRoleWithBackend } from './utils/adminAuth';
import { KanjiItem, QuizMode, QuizSubject } from './types';
import { getInitialStats, saveStats, incrementDailyActivity } from './utils/storage';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { syncAllToCloud, pullAndMergeFromCloud, ensureUserProfile } from './services/syncService';
import { checkCurrentUserAccess } from './services/inviteService';
import { checkAndGenerateStudyNotifications, syncCloudAnnouncements } from './utils/notificationService';
import {
  ThemePreference,
  ResolvedTheme,
  getStoredThemePreference,
  saveThemePreference,
  resolveTheme,
  applyThemeToDocument,
  syncThemeToSupabase
} from './utils/themeService';
import { applyJapaneseFontSize, getStoredJapaneseFontSize } from './utils/fontScaleService';
import {
  getStoredDisplayName,
  PROFILE_CHANGED_EVENT,
  saveLastVisitedBab
} from './utils/profileService';
import { X, Lock } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

const ACTIVE_TAB_STORAGE_KEY = 'zenora_active_tab_v1';
const RECENT_TABS_STORAGE_KEY = 'zenora_recent_tabs_v1';
const RESTORABLE_TABS = new Set(['beranda', 'kana', 'kotoba', 'kanji', 'grammar', 'skills', 'ai-planner', 'interview', 'ssw', 'latihan', 'analitik', 'profil', 'pengaturan']);

const BREADCRUMB_META: Record<string, { group?: string; label: string }> = {
  beranda: { label: 'Beranda' },
  kotoba: { group: 'Pembelajaran', label: 'Minna & Kosakata' },
  kana: { group: 'Pembelajaran', label: 'Hiragana & Katakana' },
  kanji: { group: 'Pembelajaran', label: 'Kanji N5–N1' },
  grammar: { group: 'Pembelajaran', label: 'Tata Bahasa N5–N1' },
  skills: { group: 'JLPT & Karier', label: 'Skill & Bank JLPT' },
  ssw: { group: 'JLPT & Karier', label: 'SSW (Tokutei Ginou)' },
  latihan: { group: 'Aktivitas', label: 'Latihan' },
  'ai-planner': { group: 'Aktivitas', label: 'Tutor & Rencana' },
  interview: { group: 'Aktivitas', label: 'Wawancara AI' },
  analitik: { label: 'Analitik' },
  profil: { label: 'Profil' },
  pengaturan: { label: 'Pengaturan' },
  admin: { label: 'Admin & CMS' },
};

export function App() {
  const [activeTab, setActiveTab] = useState<'beranda' | 'kana' | 'kotoba' | 'kanji' | 'grammar' | 'skills' | 'ai-planner' | 'interview' | 'ssw' | 'latihan' | 'analitik' | 'profil' | 'pengaturan' | 'admin'>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
      if (saved && RESTORABLE_TABS.has(saved)) {
        return saved as any;
      }
    }
    return 'beranda';
  });
  const [recentTabs, setRecentTabs] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(RECENT_TABS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && activeTab !== 'admin') {
      sessionStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTab);
      if (activeTab !== 'beranda') {
        setRecentTabs((prev) => {
          const next = [activeTab, ...prev.filter((t) => t !== activeTab)].slice(0, 4);
          localStorage.setItem(RECENT_TABS_STORAGE_KEY, JSON.stringify(next));
          return next;
        });
      }
    }
  }, [activeTab]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [themePreference, setThemePreference] = useState<ThemePreference>(() => getStoredThemePreference());
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolveTheme(getStoredThemePreference()));
  const darkMode = resolvedTheme === 'dark';

  const handleChangeThemePreference = useCallback((nextPref: ThemePreference) => {
    setThemePreference(nextPref);
    saveThemePreference(nextPref);
    const nextResolved = resolveTheme(nextPref);
    setResolvedTheme(nextResolved);
    applyThemeToDocument(nextResolved);
    syncThemeToSupabase(nextPref);
  }, []);

  const handleToggleDarkMode = useCallback(() => {
    handleChangeThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, handleChangeThemePreference]);

  useEffect(() => {
    applyJapaneseFontSize(getStoredJapaneseFontSize());
  }, []);

  // Apply theme immediately and listen for OS system theme changes when preference === 'system'
  useEffect(() => {
    const nextResolved = resolveTheme(themePreference);
    setResolvedTheme(nextResolved);
    applyThemeToDocument(nextResolved);

    if (themePreference !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      const updated = resolveTheme('system');
      setResolvedTheme(updated);
      applyThemeToDocument(updated);
    };

    mediaQuery.addEventListener('change', onSystemChange);
    return () => mediaQuery.removeEventListener('change', onSystemChange);
  }, [themePreference]);
  
  // Modals state
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [activeKanji, setActiveKanji] = useState<KanjiItem | null>(null);
  const [activeKanjiList, setActiveKanjiList] = useState<KanjiItem[] | null>(null);
  const [adminAuthModalOpen, setAdminAuthModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [onboardingPhase, setOnboardingPhase] = useState<OnboardingPhase>('closed');
  const [onboardingStep, setOnboardingStep] = useState<number>(0);

  // Role-Based Access Control (RBAC) - Admin Mode (Always verified against backend)
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);

  // Selected Bab in Kotoba section
  const [selectedBab, setSelectedBab] = useState<number | null>(null);
  const [profileDisplayName, setProfileDisplayName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const localName = localStorage.getItem('zenora_profile_name');
      if (localName && localName.trim()) return localName.trim();
    }
    return 'Pelajar';
  });
  const [practiceBab, setPracticeBab] = useState<number | null>(null);
  const [practiceType, setPracticeType] = useState<'home' | '18-modes' | 'jlpt-jft' | 'classic' | 'smart-review'>('home');
  const [practiceExamPackageId, setPracticeExamPackageId] = useState<string | undefined>(undefined);

  // User stats & persistence
  const [stats, setStats] = useState(getInitialStats());

  // Supabase Auth & Cloud Sync State
  const GUEST_SESSION_KEY = 'zenora_guest_session_v1';
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState<boolean>(
    () => typeof window !== 'undefined' && sessionStorage.getItem(GUEST_SESSION_KEY) === 'true'
  );

  useEffect(() => {
    setProfileDisplayName(getStoredDisplayName(user));
  }, [user]);

  useEffect(() => {
    const onProfileChanged = () => {
      setProfileDisplayName(getStoredDisplayName(user));
    };
    window.addEventListener(PROFILE_CHANGED_EVENT, onProfileChanged);
    return () => window.removeEventListener(PROFILE_CHANGED_EVENT, onProfileChanged);
  }, [user]);

  useEffect(() => {
    const onReplayOnboarding = (e: Event) => {
      const stepId = (e as CustomEvent<{ stepId?: string }>)?.detail?.stepId;
      setActiveTab('beranda');
      if (stepId) {
        const ordered = getOrderedTourSteps(loadTutorialState(user).goal_preference);
        const idx = ordered.findIndex((s) => s.id === stepId);
        setOnboardingStep(idx >= 0 ? idx : 0);
        setOnboardingPhase('tour');
      } else {
        setOnboardingStep(0);
        setOnboardingPhase('welcome');
      }
    };
    window.addEventListener(ONBOARDING_REPLAY_EVENT, onReplayOnboarding);
    return () => window.removeEventListener(ONBOARDING_REPLAY_EVENT, onReplayOnboarding);
  }, [user]);

  useEffect(() => {
    if (selectedBab !== null) {
      saveLastVisitedBab(selectedBab);
    }
  }, [selectedBab]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [authCallbackError, setAuthCallbackError] = useState<string>('');
  const [accessState, setAccessState] = useState<'unauthenticated' | 'checking' | 'allowed' | 'denied'>(
    () => {
      if (typeof window !== 'undefined' && sessionStorage.getItem(GUEST_SESSION_KEY) === 'true') {
        return 'allowed';
      }
      return isSupabaseConfigured ? 'checking' : 'unauthenticated';
    }
  );
  const [deniedInfo, setDeniedInfo] = useState<{ email: string; reason: string } | null>(null);

  const canShowOnboarding = accessState === 'allowed' || isGuest;

  useEffect(() => {
    if (!canShowOnboarding || activeTab !== 'beranda' || onboardingPhase !== 'closed') return;
    if (getOnboardingStatus(user) === 'not_started') {
      setOnboardingStep(0);
      setOnboardingPhase('welcome');
    }
  }, [canShowOnboarding, activeTab, user]);

  // Check auth session & handle Google OAuth callback / errors on load
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const hashRaw = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
      const hashParams = new URLSearchParams(hashRaw.includes('=') ? hashRaw : '');

      const oauthError = searchParams.get('error') || hashParams.get('error');
      const oauthErrorDesc = searchParams.get('error_description') || hashParams.get('error_description');

      if (oauthError || oauthErrorDesc) {
        const friendlyMsg =
          oauthError === 'access_denied'
            ? 'Login dengan Google dibatalkan. Silakan coba lagi jika ingin masuk.'
            : `Autentikasi Google gagal: ${oauthErrorDesc || oauthError}`;
        setAuthCallbackError(friendlyMsg);
        setAuthOpen(true);

        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }

    if (supabase && isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (error) {
          setAuthCallbackError(error.message || 'Gagal memulihkan sesi login.');
        }
        setUser(session?.user ?? null);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        setUser(session?.user ?? null);
        if (event === 'SIGNED_IN' && typeof window !== 'undefined') {
          setAuthCallbackError('');
          const hasAuthParams =
            window.location.search.includes('code=') ||
            window.location.hash.includes('access_token=');
          if (hasAuthParams) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        }
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  // When user logs in, ensure profile exists (default role: 'user'), pull and merge data from cloud
  const handleCloudSync = useCallback(async (currentUser: User) => {
    setIsSyncing(true);
    try {
      await ensureUserProfile(currentUser);
      const merged = await pullAndMergeFromCloud(currentUser.id, stats);
      setStats(merged);
      saveStats(merged);
      // Sync merged data back up
      await syncAllToCloud(currentUser.id, merged);
    } catch (e) {
      console.error('Error during cloud sync:', e);
    } finally {
      setIsSyncing(false);
    }
  }, [stats]);

  useEffect(() => {
    let active = true;

    const verifyAndInitializeUser = async (currentUser: User) => {
      setAccessState('checking');
      const access = await checkCurrentUserAccess(currentUser.email || '');
      if (!active) return;

      if (!access.allowed) {
        if (supabase) {
          await supabase.auth.signOut();
        }
        if (!active) return;
        setUser(null);
        setIsAdminMode(false);
        setAdminAuthenticated(false);
        setAccessState('denied');
        const reason =
          access.reason ||
          'Gagal memverifikasi sesi login Anda. Silakan masuk kembali.';
        setDeniedInfo({ email: access.email || currentUser.email || '', reason });
        setAuthCallbackError(reason);
        if (activeTab === 'admin') {
          setActiveTab('beranda');
        }
        return;
      }

      setDeniedInfo(null);
      setIsGuest(false);
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(GUEST_SESSION_KEY);
      }
      setAccessState('allowed');
      handleCloudSync(currentUser);

      const cloudTheme = currentUser.user_metadata?.zenora_theme;
      if (cloudTheme === 'dark' || cloudTheme === 'light' || cloudTheme === 'system') {
        const localStored = localStorage.getItem('zenora_theme_preference_v1');
        if (!localStored) {
          setThemePreference(cloudTheme);
          saveThemePreference(cloudTheme);
        }
      }

      const isAdmin = await verifyAdminRoleWithBackend(currentUser);
      if (active) {
        setIsAdminMode(isAdmin);
        if (!isAdmin && activeTab === 'admin') {
          setActiveTab('beranda');
        }
      }
    };

    if (user) {
      verifyAndInitializeUser(user);
    } else {
      setIsAdminMode(false);
      setAdminAuthenticated(false);
      setAccessState((prev) => (prev === 'denied' ? 'denied' : 'unauthenticated'));
      if (activeTab === 'admin') {
        setActiveTab('beranda');
      }
    }

    return () => {
      active = false;
    };
  }, [user?.id]);

  // Check and generate relevant real study & progress notifications + sync cloud announcements
  useEffect(() => {
    checkAndGenerateStudyNotifications(stats, user);
    syncCloudAnnouncements(user?.id);
  }, [stats.streakDays, stats.learnedKotobaIds.length, user]);

  const handleGuestLogin = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(GUEST_SESSION_KEY, 'true');
    }
    setIsGuest(true);
    setIsAdminMode(false);
    setAdminAuthenticated(false);
    setDeniedInfo(null);
    setAuthCallbackError('');
    setAccessState('allowed');
    setAuthOpen(false);
    if (activeTab === 'admin') {
      setActiveTab('beranda');
    }
  };

  const handleOpenAdminAuth = () => {
    if (isGuest) {
      setAuthOpen(true);
      return;
    }
    setAdminAuthModalOpen(true);
  };

  const handleAdminAuthSuccess = () => {
    setIsAdminMode(true);
    setAdminAuthenticated(true);
    setActiveTab('admin');
  };

  const handleExitAdminMode = () => {
    setIsAdminMode(false);
    setAdminAuthenticated(false);
    if (activeTab === 'admin') {
      setActiveTab('beranda');
    }
  };

  // Persist locally & sync to cloud on stats change
  useEffect(() => {
    saveStats(stats);
    if (user && isSupabaseConfigured) {
      // Debounced cloud sync
      const timer = setTimeout(() => {
        syncAllToCloud(user.id, stats);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [stats, user]);

  const handleSignOut = async () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(GUEST_SESSION_KEY);
    }
    setIsGuest(false);
    setIsAdminMode(false);
    setAdminAuthenticated(false);
    setAccessState('unauthenticated');
    if (activeTab === 'admin') {
      setActiveTab('beranda');
    }
    if (supabase && user) {
      await supabase.auth.signOut();
      setUser(null);
    }
  };

  // Global Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleLearnedKotoba = (id: string) => {
    setStats(prev => {
      const exists = prev.learnedKotobaIds.includes(id);
      const next = {
        ...prev,
        learnedKotobaIds: exists 
          ? prev.learnedKotobaIds.filter(i => i !== id)
          : [...prev.learnedKotobaIds, id]
      };
      if (!exists) showToast('Kosakata ditandai sudah dipelajari');
      return exists ? next : incrementDailyActivity(next, 1);
    });
  };

  const handleToggleBookmarkKotoba = (id: string) => {
    setStats(prev => {
      const exists = prev.bookmarkedKotobaIds.includes(id);
      showToast(exists ? 'Bookmark dihapus' : 'Ditambahkan ke bookmark', 'info');
      return {
        ...prev,
        bookmarkedKotobaIds: exists 
          ? prev.bookmarkedKotobaIds.filter(i => i !== id)
          : [...prev.bookmarkedKotobaIds, id]
      };
    });
  };

  const handleToggleLearnedKanji = (id: number) => {
    setStats(prev => {
      const exists = prev.learnedKanjiIds.includes(id);
      const next = {
        ...prev,
        learnedKanjiIds: exists 
          ? prev.learnedKanjiIds.filter(i => i !== id)
          : [...prev.learnedKanjiIds, id]
      };
      return exists ? next : incrementDailyActivity(next, 1);
    });
  };

  const handleToggleLearnedKana = (char: string) => {
    setStats(prev => {
      const current = prev.learnedKanaChars || [];
      const exists = current.includes(char);
      const next = {
        ...prev,
        learnedKanaChars: exists
          ? current.filter(c => c !== char)
          : [...current, char]
      };
      return exists ? next : incrementDailyActivity(next, 1);
    });
  };

  const handleRecordQuizResult = (score: number, total: number, mode: QuizMode, subject: QuizSubject) => {
    setStats(prev => incrementDailyActivity({
      ...prev,
      quizHistory: [
        ...prev.quizHistory,
        {
          date: new Date().toISOString(),
          score,
          total,
          mode,
          subject
        }
      ]
    }, Math.max(1, score)));
  };

  const handleRecordActivityCount = (count: number) => {
    setStats(prev => incrementDailyActivity(prev, count));
  };

  const handleSelectKanji = (kanji: KanjiItem, list?: KanjiItem[]) => {
    setActiveKanji(kanji);
    if (list && list.length > 0) {
      setActiveKanjiList(list);
    }
  };

  const handleStartQuizFromBab = (bab: number) => {
    setPracticeBab(bab);
    setPracticeType('18-modes');
    setActiveTab('latihan');
  };

  const handleNavigateSubMateri = (sub: 'kana' | 'materi-bab' | 'kanji' | 'kotoba-bunpou' | 'kotoba' | 'bunpou') => {
    if (sub === 'kana') {
      setActiveTab('kana');
    } else if (sub === 'kanji') {
      setActiveTab('kanji');
    } else if (sub === 'materi-bab' || sub === 'kotoba-bunpou') {
      setSelectedBab(null);
      setActiveTab('kotoba');
    } else if (sub === 'kotoba' || sub === 'bunpou') {
      setSelectedBab(null);
      setActiveTab('kotoba');
    }
  };

  const handleNavigateSubLatihan = (sub: '18-modes' | 'jlpt' | 'jft') => {
    if (sub === '18-modes') {
      setPracticeType('18-modes');
      setActiveTab('latihan');
    } else if (sub === 'jlpt') {
      setPracticeType('jlpt-jft');
      setPracticeExamPackageId('JLPT_N5');
      setActiveTab('latihan');
    } else if (sub === 'jft') {
      setPracticeType('jlpt-jft');
      setPracticeExamPackageId('JFT_BASIC_A2');
      setActiveTab('latihan');
    }
  };

  // Enforce Gate: unauthenticated users cannot access ZENORA pages or data unless Guest mode is active
  if (accessState !== 'allowed' && !isGuest) {
    return (
      <>
        <InviteGateScreen
          isChecking={accessState === 'checking'}
          deniedEmail={deniedInfo?.email}
          deniedReason={deniedInfo?.reason}
          onOpenAuth={() => setAuthOpen(true)}
          onGuestLogin={handleGuestLogin}
        />
        <AuthModal
          isOpen={authOpen}
          initialError={authCallbackError}
          onClose={() => {
            setAuthOpen(false);
            setAuthCallbackError('');
          }}
          onAuthSuccess={() => {
            setAuthCallbackError('');
          }}
          onGuestLogin={handleGuestLogin}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-base)] text-[var(--text-primary)] font-['Plus_Jakarta_Sans',sans-serif] selection:bg-[var(--primary)] selection:text-white antialiased transition-colors duration-200">
      
      {/* 1. DESKTOP SIDEBAR (Persistent Across All Tabs) */}
      <div className="hidden lg:block shrink-0">
        <Sidebar
          activeTab={activeTab}
          onNavigateTab={(tab) => {
            if (tab === 'kotoba') setSelectedBab(null);
            if (tab === 'latihan') setPracticeType('home');
            setActiveTab(tab);
          }}
          onNavigateSmartReview={() => {
            setPracticeType('smart-review');
            setActiveTab('latihan');
          }}
          onOpenAuth={() => setAuthOpen(true)}
          user={user}
          darkMode={darkMode}
          onToggleDarkMode={handleToggleDarkMode}
          themePreference={themePreference}
          onChangeThemePreference={handleChangeThemePreference}
          isAdminMode={isAdminMode}
          isGuest={isGuest}
          onOpenAdminAuth={handleOpenAdminAuth}
          onExitAdminMode={handleExitAdminMode}
          onOpenHelp={() => setHelpModalOpen(true)}
        />
      </div>

      {/* MOBILE DRAWER OVERLAY */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div 
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 modal-backdrop"
          />

          {/* Drawer Sidebar */}
          <div className="relative w-72 max-w-[85vw] h-full bg-[var(--bg-sidebar)] z-10 flex flex-col shadow-2xl animate-drawer-slide">
            <div className="p-4 flex justify-end">
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)]"
                aria-label="Tutup Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <Sidebar
                isMobileDrawer
                activeTab={activeTab}
                onNavigateTab={(tab) => {
                  setMobileDrawerOpen(false);
                  if (tab === 'kotoba') setSelectedBab(null);
                  if (tab === 'latihan') setPracticeType('home');
                  setActiveTab(tab);
                }}
                onNavigateSmartReview={() => {
                  setMobileDrawerOpen(false);
                  setPracticeType('smart-review');
                  setActiveTab('latihan');
                }}
                onOpenAuth={() => {
                  setMobileDrawerOpen(false);
                  setAuthOpen(true);
                }}
                user={user}
                darkMode={darkMode}
                onToggleDarkMode={handleToggleDarkMode}
                themePreference={themePreference}
                onChangeThemePreference={handleChangeThemePreference}
                isAdminMode={isAdminMode}
                isGuest={isGuest}
                onOpenAdminAuth={handleOpenAdminAuth}
                onExitAdminMode={handleExitAdminMode}
                onOpenHelp={() => {
                  setMobileDrawerOpen(false);
                  setHelpModalOpen(true);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. MAIN CONTENT AREA */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen overflow-x-clip">
        
        {/* GLOBAL TOP NAVIGATION BAR (Always Available) */}
        <TopNavigation
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAuth={() => setAuthOpen(true)}
          onNavigateToProfile={() => setActiveTab('profil')}
          user={user}
          displayName={profileDisplayName}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          isSyncing={isSyncing}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          streakDays={stats.streakDays}
          isAdminMode={isAdminMode}
          onNavigateToAdmin={() => setActiveTab('admin')}
          onNavigate={(tab, params) => {
            if (params?.bab) setSelectedBab(params.bab);
            setActiveTab(tab);
          }}
        />

        {/* MAIN BODY SCROLLABLE CONTAINER */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeTab !== 'beranda' && BREADCRUMB_META[activeTab] && (
            <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <button
                type="button"
                onClick={() => setActiveTab('beranda')}
                className="font-semibold hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Beranda
              </button>
              {BREADCRUMB_META[activeTab].group && (
                <>
                  <span>/</span>
                  <span>{BREADCRUMB_META[activeTab].group}</span>
                </>
              )}
              <span>/</span>
              <span className="font-bold text-[var(--text-primary)]">
                {BREADCRUMB_META[activeTab].label}
              </span>
            </nav>
          )}
          <div key={activeTab} className="page-transition">
          {activeTab === 'beranda' && (
            <HomeDashboard
              onNavigate={(tab) => {
                if (tab === 'kotoba') setSelectedBab(null);
                setActiveTab(tab);
              }}
              onNavigateToPlanner={() => setActiveTab('ai-planner')}
              userName={profileDisplayName}
              learnedKotobaIds={stats.learnedKotobaIds}
              learnedKanjiIds={stats.learnedKanjiIds}
              learnedKotobaCount={stats.learnedKotobaIds.length}
              learnedKanjiCount={stats.learnedKanjiIds.length}
              streakDays={stats.streakDays}
              stats={stats}
              darkMode={darkMode}
              isGuest={isGuest}
              onOpenAuth={() => setAuthOpen(true)}
              onSelectKanji={handleSelectKanji}
              onRecordActivity={handleRecordActivityCount}
              onSelectChapter={(bab) => {
                setSelectedBab(bab);
                setActiveTab('kotoba');
              }}
            />
          )}

          <ErrorBoundary>
          <Suspense
            fallback={
              <div className="space-y-4 animate-fade-in py-2" aria-busy="true" aria-label="Memuat modul pembelajaran">
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)]">
                  <ZenoraLogo size="sm" className="animate-pulse" />
                  <span className="text-xs font-bold text-[var(--text-secondary)]">Memuat modul ZENORA...</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="h-28 rounded-2xl skeleton-shimmer border border-[var(--border)]" />
                  <div className="h-28 rounded-2xl skeleton-shimmer border border-[var(--border)]" />
                  <div className="h-28 rounded-2xl skeleton-shimmer border border-[var(--border)]" />
                </div>
                <div className="h-56 rounded-2xl skeleton-shimmer border border-[var(--border)]" />
              </div>
            }
          >
          {activeTab === 'kana' && (
            <KanaSection
              learnedKanaChars={stats.learnedKanaChars || []}
              onToggleLearned={handleToggleLearnedKana}
            />
          )}

          {activeTab === 'kotoba' && (
            <KotobaSection
              selectedBab={selectedBab}
              setSelectedBab={setSelectedBab}
              learnedKotobaIds={stats.learnedKotobaIds}
              bookmarkedKotobaIds={stats.bookmarkedKotobaIds}
              onToggleLearned={handleToggleLearnedKotoba}
              onToggleBookmark={handleToggleBookmarkKotoba}
              onStartQuiz={handleStartQuizFromBab}
              onSelectKanji={handleSelectKanji}
              isAdminMode={isAdminMode}
            />
          )}

          {activeTab === 'kanji' && (
            <KanjiSection
              onSelectKanji={handleSelectKanji}
              learnedKanjiIds={stats.learnedKanjiIds}
              onToggleLearned={handleToggleLearnedKanji}
            />
          )}

          {activeTab === 'grammar' && (
            <GrammarCenterSection
              onNavigateChapter={(bab) => {
                setSelectedBab(bab);
                setActiveTab('kotoba');
              }}
            />
          )}

          {activeTab === 'skills' && <SkillCentersSection />}

          {activeTab === 'ai-planner' && (
            <AiPlannerSection
              stats={stats}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onRecordActivity={handleRecordActivityCount}
            />
          )}

          {activeTab === 'interview' && (
            <InterviewSimulatorSection
              user={user}
              onRecordActivity={handleRecordActivityCount}
            />
          )}

          {activeTab === 'ssw' && (
            <SswSection
              onNavigateToJft={() => {
                setPracticeType('jlpt-jft');
                setPracticeExamPackageId('JFT_BASIC_A2');
                setActiveTab('latihan');
              }}
              onNavigateToBab={(bab) => {
                setSelectedBab(bab);
                setActiveTab('kotoba');
              }}
            />
          )}

          {activeTab === 'latihan' && (
            <PracticeSection
              initialBab={practiceBab}
              initialPracticeType={practiceType}
              initialExamPackageId={practiceExamPackageId}
              learnedKanjiIds={stats.learnedKanjiIds}
              onRecordResult={handleRecordQuizResult}
              onNavigateHome={() => setActiveTab('beranda')}
            />
          )}

          {activeTab === 'analitik' && (
            <AnalyticsSection
              stats={stats}
              onNavigate={(tab) => {
                if (tab === 'kotoba') setSelectedBab(null);
                setActiveTab(tab);
              }}
            />
          )}

          {(activeTab === 'profil' || activeTab === 'pengaturan') && (
            <ProfileSection
              viewMode={activeTab === 'pengaturan' ? 'settings' : 'profile'}
              stats={stats}
              user={user}
              onOpenAuth={() => setAuthOpen(true)}
              onSignOut={handleSignOut}
              isSyncing={isSyncing}
              onSync={() => {
                if (user) handleCloudSync(user);
              }}
              onNavigate={(tab) => {
                if (tab === 'kotoba') setSelectedBab(null);
                setActiveTab(tab as any);
              }}
              darkMode={darkMode}
              onToggleDarkMode={handleToggleDarkMode}
              themePreference={themePreference}
              onChangeThemePreference={handleChangeThemePreference}
              isAdminMode={isAdminMode}
              onOpenAdminAuth={handleOpenAdminAuth}
              onExitAdminMode={handleExitAdminMode}
            />
          )}

          {activeTab === 'admin' && (
            isAdminMode ? (
              <AdminSection
                onBackToApp={() => setActiveTab('beranda')}
                user={user}
                onSyncCloud={() => {
                  if (user) handleCloudSync(user);
                }}
                isSyncing={isSyncing}
              />
            ) : (
              <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-[var(--destructive-bg)] border border-[var(--destructive-border)] flex items-center justify-center mb-4">
                  <Lock className="w-8 h-8 text-[var(--destructive)]" />
                </div>
                <h2 className="text-2xl font-black text-[var(--text-primary)] font-['Manrope'] mb-2">Akses Dibatasi</h2>
                <p className="text-sm text-[var(--text-secondary)] max-w-md mb-6 leading-relaxed">
                  Anda saat ini berada dalam <span className="text-[var(--primary)] font-bold">Mode Siswa</span>. Untuk membuka konsol manajemen kurikulum, kosakata, dan CBT, silakan verifikasi hak akses administrator.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveTab('beranda')}
                    className="px-5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs font-bold hover:border-[var(--primary)] transition-all cursor-pointer"
                  >
                    Kembali ke Beranda
                  </button>
                  <button
                    onClick={handleOpenAdminAuth}
                    className="px-5 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold shadow-sm transition-all cursor-pointer"
                  >
                    Verifikasi Akses Admin
                  </button>
                </div>
              </div>
            )
          )}
          </Suspense>
          </ErrorBoundary>
          </div>

        </main>

      </div>

      {/* Kanji Detail & Stroke Canvas Modal (Lazy) */}
      {activeKanji && (
        <Suspense fallback={null}>
          <KanjiModal
            kanji={activeKanji}
            onClose={() => setActiveKanji(null)}
            isLearned={stats.learnedKanjiIds.includes(activeKanji.id)}
            onToggleLearned={handleToggleLearnedKanji}
            kanjiList={activeKanjiList || undefined}
            onSelectKanji={(k) => setActiveKanji(k)}
          />
        </Suspense>
      )}

      {/* Quick Search Modal (Lazy) */}
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectKanji={handleSelectKanji}
            onSelectBab={(bab) => {
              setSelectedBab(bab);
              setActiveTab('kotoba');
            }}
            onNavigate={(tab) => {
              setActiveTab(tab);
            }}
            recentTabs={recentTabs as any}
          />
        </Suspense>
      )}

      {/* Supabase Authentication & Cloud Database Modal (Lazy) */}
      {authOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={authOpen}
            initialError={authCallbackError}
            onClose={() => {
              setAuthOpen(false);
              setAuthCallbackError('');
            }}
            onAuthSuccess={() => {
              setAuthCallbackError('');
              if (user) handleCloudSync(user);
            }}
            onGuestLogin={handleGuestLogin}
          />
        </Suspense>
      )}

      {/* Admin Security Access Verification Modal */}
      <AdminAuthModal
        isOpen={adminAuthModalOpen}
        onClose={() => setAdminAuthModalOpen(false)}
        onSuccess={handleAdminAuthSuccess}
        user={user}
      />

      <ContextualHelpModal
        isOpen={helpModalOpen}
        activeTab={activeTab}
        onClose={() => setHelpModalOpen(false)}
        onStartTour={() => {
          setActiveTab('beranda');
          setOnboardingStep(0);
          setOnboardingPhase('welcome');
        }}
      />

      <OnboardingTour
        phase={onboardingPhase}
        stepIndex={onboardingStep}
        onStartTour={() => {
          setActiveTab('beranda');
          setOnboardingStep(0);
          setOnboardingPhase('tour');
          void saveOnboardingStatus('in_progress', user);
        }}
        onStepChange={(next) => setOnboardingStep(next)}
        onComplete={() => {
          setOnboardingPhase('closed');
          void saveOnboardingStatus('completed', user);
        }}
        onSkip={() => {
          setOnboardingPhase('closed');
          void saveOnboardingStatus('skipped', user);
        }}
      />

      <ToastHost />
    </div>
  );
}

export default App;
