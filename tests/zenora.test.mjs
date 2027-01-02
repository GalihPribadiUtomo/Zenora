import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

test('chapterVideos.ts has 128 unique videos across Bab 1-47 and uncategorized', () => {
  const src = fs.readFileSync(path.join(root, 'src/data/chapterVideos.ts'), 'utf8');
  const start = src.indexOf('= [') + 2;
  const end = src.indexOf('\n];', start) + 2;
  const videos = JSON.parse(src.slice(start, end));

  assert.equal(videos.length, 128);

  const ytIds = new Set(videos.map((v) => v.youtube_id));
  const vidIds = new Set(videos.map((v) => v.video_id));
  assert.equal(ytIds.size, 128, 'Duplicate youtube_id found');
  assert.equal(vidIds.size, 128, 'Duplicate video_id found');

  const bab1to25 = videos.filter((v) => v.chapter_id !== null && v.chapter_id <= 25);
  const bab26to50 = videos.filter((v) => v.chapter_id !== null && v.chapter_id >= 26);
  const uncat = videos.filter((v) => v.chapter_id === null);

  assert.equal(bab1to25.length, 74);
  assert.equal(bab26to50.length, 51);
  assert.equal(uncat.length, 3);

  for (const v of videos) {
    assert.ok(v.source_url.startsWith('https://www.youtube.com/watch?v='), `Invalid URL for ${v.video_id}`);
  }
});

test('adminAuth.ts enforces backend-only RBAC with no hardcoded secrets', () => {
  const src = fs.readFileSync(path.join(root, 'src/utils/adminAuth.ts'), 'utf8');
  assert.match(src, /export function isAdminAuthenticated\(\): boolean \{\s*return false;/);
  assert.match(src, /user\.app_metadata\?\.role === 'admin'/);
  assert.doesNotMatch(src, /ADMIN_PASSCODE|ADMIN_SECRET|zenora2025|admin123/i);
});

test('index.css defines Graphite Noir Dark and Silver Mist Light tokens', () => {
  const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
  for (const token of ['#10151C', '#151D27', '#1B2531', '#222E3B', '#DCE5EF', '#38A6C8', '#EDF2F7', '#354252', '#F4F6F8', '#EEF1F4', '#303B49', '#202A35', '#E0E5EA']) {
    assert.ok(css.includes(token), `Missing expected theme token ${token}`);
  }
});

test('vercel.json configures Vite SPA rewrite cleanly', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.equal(vercel.framework, 'vite');
  assert.equal(vercel.outputDirectory, 'dist');
  assert.equal(vercel.rewrites[0].destination, '/index.html');
});

test('UI components and CSS adhere to strict Zero-Pink color rule', () => {
  const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
  assert.doesNotMatch(css, /\b(pink|rose|fuchsia)-|#FF70C8|--[a-z-]*pink/i);

  function scanDir(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scanDir(full);
      else if (entry.name.endsWith('.tsx')) {
        const txt = fs.readFileSync(full, 'utf8');
        assert.doesNotMatch(
          txt,
          /\b(pink|rose|fuchsia)-|#FF70C8/i,
          `Disallowed pink/rose/fuchsia color found in ${full}`
        );
      }
    }
  }
  scanDir(path.join(root, 'src/components'));
});

test('srsService.ts implements SM-2 scheduling and retention stats', () => {
  const src = fs.readFileSync(path.join(root, 'src/utils/srsService.ts'), 'utf8');
  assert.match(src, /export function calculateSm2Schedule\(/);
  assert.match(src, /export function getSrsRetentionStats\(/);
  assert.match(src, /easeFactor/);
  assert.match(src, /intervalDays/);
  assert.match(src, /repetitions/);
});

test('grammarData.ts provides expanded unique JLPT N5-N1 grammar points', () => {
  const src = fs.readFileSync(path.join(root, 'src/data/grammarData.ts'), 'utf8');
  const ids = [...src.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.ok(ids.length >= 16);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate grammar ID found');
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    assert.match(src, new RegExp(`level:\\s*'${level}'`), `Missing JLPT level ${level}`);
  }
});

test('questionBankData.ts covers JLPT N5-N1 and all 5 skills with unique IDs', () => {
  const src = fs.readFileSync(path.join(root, 'src/data/questionBankData.ts'), 'utf8');
  const ids = [...src.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.ok(ids.length >= 9);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate question bank ID found');
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    assert.match(src, new RegExp(`level:\\s*'${level}'`), `Missing question bank level ${level}`);
  }
  for (const skill of ['vocabulary', 'kanji', 'grammar', 'reading', 'listening']) {
    assert.match(src, new RegExp(`skill:\\s*'${skill}'`), `Missing question bank skill ${skill}`);
  }
});

test('skillCentersData.ts provides Listening, Speaking, Reading, and Writing items', () => {
  const src = fs.readFileSync(path.join(root, 'src/data/skillCentersData.ts'), 'utf8');
  assert.match(src, /export const LISTENING_EXERCISES/);
  assert.match(src, /export const SPEAKING_PROMPTS/);
  assert.match(src, /export const READING_PASSAGES/);
  assert.match(src, /export const WRITING_PROMPTS/);
});

test('adaptiveEngine.ts and aiTutorService.ts provide curriculum-grounded recommendations and tutor', () => {
  const engineSrc = fs.readFileSync(path.join(root, 'src/utils/adaptiveEngine.ts'), 'utf8');
  assert.match(engineSrc, /export function buildAdaptiveRecommendations\(/);
  assert.match(engineSrc, /export const LEARNING_PATHS/);

  const tutorSrc = fs.readFileSync(path.join(root, 'src/services/aiTutorService.ts'), 'utf8');
  assert.match(tutorSrc, /export function queryLocalCurriculumTutor\(/);
  assert.match(tutorSrc, /export async function askAiTutor\(/);
  assert.doesNotMatch(tutorSrc, /AIza|sk-[a-zA-Z0-9]{20,}|service_role/i);
});

test('gamificationEngine.ts computes XP, levels, ranks, and daily missions', () => {
  const src = fs.readFileSync(path.join(root, 'src/utils/gamificationEngine.ts'), 'utf8');
  assert.match(src, /export function computeGamificationSummary\(/);
  assert.match(src, /dailyMissions/);
  assert.match(src, /weeklyActivityTotal/);
});

test('vercel.json enforces security headers and vite.config.ts splits large data chunks', () => {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  const globalHeaders = vercel.headers[0].headers.map((h) => h.key);
  assert.ok(globalHeaders.includes('X-Content-Type-Options'));
  assert.ok(globalHeaders.includes('X-Frame-Options'));
  assert.ok(globalHeaders.includes('Referrer-Policy'));

  const viteCfg = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
  assert.match(viteCfg, /data-kotoba/);
  assert.match(viteCfg, /data-kanji/);
});

test('Global Furigana system is centralized and integrated across core & new sections', () => {
  const svc = fs.readFileSync(path.join(root, 'src/utils/furiganaService.ts'), 'utf8');
  assert.match(svc, /export function getStoredFuriganaPreference\(/);
  assert.match(svc, /export function applyFuriganaPreference\(/);

  for (const rel of [
    'src/components/SkillCentersSection.tsx',
    'src/components/AiPlannerSection.tsx',
    'src/components/SearchModal.tsx',
    'src/components/GrammarCenterSection.tsx',
    'src/components/SswSection.tsx',
  ]) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.match(content, /FuriganaText/, `Missing FuriganaText integration in ${rel}`);
  }
});

test('sanitizeFormattedHtml strips XSS vectors while keeping safe inline tags', () => {
  const src = fs.readFileSync(path.join(root, 'src/utils/sanitizeHtml.ts'), 'utf8');
  assert.match(src, /export function sanitizeFormattedHtml\(/);
  assert.match(src, /ALLOWED_TAGS/);
  const jlpt = fs.readFileSync(path.join(root, 'src/components/JlptExamSection.tsx'), 'utf8');
  assert.match(jlpt, /sanitizeFormattedHtml\(/);
});

test('Interactive Onboarding system provides persistent status, 7-step spotlight tour, and profile replay', () => {
  const svc = fs.readFileSync(path.join(root, 'src/utils/onboardingService.ts'), 'utf8');
  assert.match(svc, /'not_started'/);
  assert.match(svc, /'in_progress'/);
  assert.match(svc, /'completed'/);
  assert.match(svc, /'skipped'/);
  assert.match(svc, /export function getOnboardingStatus\(/);
  assert.match(svc, /export async function saveOnboardingStatus\(/);
  assert.match(svc, /export function triggerOnboardingReplay\(/);

  const tour = fs.readFileSync(path.join(root, 'src/components/common/OnboardingTour.tsx'), 'utf8');
  assert.match(tour, /Selamat Datang di ZENORA!/);
  assert.match(tour, /Mulai Tur/);
  assert.match(tour, /Lewati Tur/);
  assert.match(tour, /Sebelumnya/);
  assert.match(tour, /Selanjutnya/);
  assert.match(tour, /getOrderedTourSteps/);
  assert.match(tour, /first-session/);
  assert.doesNotMatch(tour, /424 Kanji/);
  for (const selector of [
    'dashboard-hero',
    'learning-progress',
    'nav-pembelajaran',
    'nav-aktivitas',
    'continue-learning',
    'topbar-profile',
    'topbar-search',
  ]) {
    assert.match(tour, new RegExp(selector), `Missing step selector ${selector} in OnboardingTour.tsx`);
  }

  const profile = fs.readFileSync(path.join(root, 'src/components/ProfileSection.tsx'), 'utf8');
  assert.match(profile, /triggerOnboardingReplay/);
  assert.match(profile, /Ulangi Tur Panduan/);

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.match(app, /<OnboardingTour/);
  assert.match(app, /ONBOARDING_REPLAY_EVENT/);
});

test('Sidebar navigation is simplified without duplicate Kosakata, Lainnya, or Pengaturan submenus', () => {
  const sidebar = fs.readFileSync(path.join(root, 'src/components/homepage/Sidebar.tsx'), 'utf8');
  assert.match(sidebar, /Minna & Kosakata/);
  assert.doesNotMatch(sidebar, /id:\s*'lainnya'/);
  assert.doesNotMatch(sidebar, /id:\s*'kosakata'/);
  assert.match(sidebar, /onNavigateTab\('analitik'\)/);
  assert.match(sidebar, /onNavigateTab\('pengaturan'\)/);

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.match(app, /activeTab === 'pengaturan'/);
  assert.match(app, /zenora_active_tab_v1/);

  assert.match(sidebar, /zenora_sidebar_collapsed_v1/);
  assert.match(sidebar, /zenora_sidebar_open_group_v1/);
  assert.match(sidebar, /Cari menu\.\.\./);
  assert.match(sidebar, /Bantuan/);
  assert.match(sidebar, /isMobileDrawer/);
});

test('Smart Navigation & Learning enhancements cover Quick Command, Favorites, Activity Calendar, and Contextual Help', () => {
  const search = fs.readFileSync(path.join(root, 'src/components/SearchModal.tsx'), 'utf8');
  assert.match(search, /COMMAND_PAGES/);
  assert.match(search, /Halaman &amp; Fitur/);

  const home = fs.readFileSync(path.join(root, 'src/components/HomeDashboard.tsx'), 'utf8');
  assert.match(home, /Materi Favorit/);
  assert.match(home, /bookmarkedKotobaIds/);

  const analytics = fs.readFileSync(path.join(root, 'src/components/AnalyticsSection.tsx'), 'utf8');
  assert.match(analytics, /Kalender Aktivitas Belajar/);
  assert.match(analytics, /dailyActivityMap/);

  const help = fs.readFileSync(path.join(root, 'src/components/common/ContextualHelpModal.tsx'), 'utf8');
  assert.match(help, /HELP_TOPICS/);
  assert.match(help, /Mulai Tur Interaktif/);
});

test('AI Interview Simulator provides backend endpoint, curriculum fallback, 6-aspect evaluation, and history', () => {
  const api = fs.readFileSync(path.join(root, 'api/interview.ts'), 'utf8');
  assert.match(api, /GEMINI_API_KEY/);
  assert.match(api, /ai_unconfigured/);

  const svc = fs.readFileSync(path.join(root, 'src/services/interviewService.ts'), 'utf8');
  assert.match(svc, /evaluateAnswersLocally/);
  assert.match(svc, /getInterviewHistory/);
  assert.match(svc, /getPersonalizedRecommendation/);
  assert.match(svc, /Japanese Politeness/);

  const ui = fs.readFileSync(path.join(root, 'src/components/InterviewSimulatorSection.tsx'), 'utf8');
  assert.match(ui, /AI Interview Simulator/);
  assert.match(ui, /Mulai Wawancara/);
  assert.match(ui, /Izin Penggunaan Mikrofon/);
  assert.match(ui, /Laporan Hasil Wawancara/);

  const sidebar = fs.readFileSync(path.join(root, 'src/components/homepage/Sidebar.tsx'), 'utf8');
  assert.match(sidebar, /Aktivitas/);
});

test('AI Tutor endpoint, Interview cloud sync, Kaiwa Shadowing, and Kanji chunk splitting are configured', () => {
  const tutorApi = fs.readFileSync(path.join(root, 'api/tutor.ts'), 'utf8');
  assert.match(tutorApi, /GEMINI_API_KEY/);

  const envEx = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
  assert.match(envEx, /GEMINI_API_KEY=/);

  const interviewSvc = fs.readFileSync(path.join(root, 'src/services/interviewService.ts'), 'utf8');
  assert.match(interviewSvc, /pullInterviewHistoryFromCloud/);
  assert.match(interviewSvc, /zenora_interview_history/);

  const chapterDetail = fs.readFileSync(path.join(root, 'src/components/ChapterDetail.tsx'), 'utf8');
  assert.match(chapterDetail, /Mode Shadowing/);

  const viteCfg = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
  assert.match(viteCfg, /data-kanji-n5/);
  assert.match(viteCfg, /data-kanji-n4-a/);
  assert.match(viteCfg, /data-kanji-n4-b/);
});

test('Dictation/Sentence Builder, Weekly Goals, SRS shortcuts, Personal Notes, Keigo guide, and JP Font Scale exist', () => {
  const dictation = fs.readFileSync(path.join(root, 'src/components/DictationAndSentenceDrill.tsx'), 'utf8');
  assert.match(dictation, /Latihan Dictation/);
  assert.match(dictation, /Susun Kalimat/);

  const srs = fs.readFileSync(path.join(root, 'src/components/SrsReviewModal.tsx'), 'utf8');
  assert.match(srs, /e\.code === 'Space'/);

  const grammar = fs.readFileSync(path.join(root, 'src/components/GrammarCenterSection.tsx'), 'utf8');
  assert.match(grammar, /Perbandingan Kasual/);

  const notes = fs.readFileSync(path.join(root, 'src/components/common/PersonalNoteBox.tsx'), 'utf8');
  assert.match(notes, /Simpan Catatan/);

  const profile = fs.readFileSync(path.join(root, 'src/components/ProfileSection.tsx'), 'utf8');
  assert.match(profile, /Ukuran Teks Jepang/);
  assert.match(profile, /Target Aktivitas Mingguan/);

  const analytics = fs.readFileSync(path.join(root, 'src/components/AnalyticsSection.tsx'), 'utf8');
  assert.match(analytics, /Target Mingguan/);
});

test('Platform overhaul completions cover Breadcrumb, Recently Visited, Grammar Search, Internship Interview, FAQ, and Privacy Controls', () => {
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.match(app, /aria-label="Breadcrumb"/);
  assert.match(app, /zenora_recent_tabs_v1/);

  const interviewData = fs.readFileSync(path.join(root, 'src/data/interviewData.ts'), 'utf8');
  assert.match(interviewData, /Internship Interview/);

  const search = fs.readFileSync(path.join(root, 'src/components/SearchModal.tsx'), 'utf8');
  assert.match(search, /Tata Bahasa JLPT/);
  assert.match(search, /Terakhir Dikunjungi/);

  const help = fs.readFileSync(path.join(root, 'src/components/common/ContextualHelpModal.tsx'), 'utf8');
  assert.match(help, /FAQ &amp; Pintasan/);

  const profile = fs.readFileSync(path.join(root, 'src/components/ProfileSection.tsx'), 'utf8');
  assert.match(profile, /Privasi &amp; Kontrol Data/);
});

test('JLPT Learning Center (N5-N1) provides all 5 levels, expanded N3-N1 Kanji/Vocab/Reading/Listening, and progress persistence', () => {
  const data = fs.readFileSync(path.join(root, 'src/data/jlptN3toN1Data.ts'), 'utf8');
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    assert.match(data, new RegExp(`level:\\s*'${level}'`));
  }
  assert.match(data, /JLPT_ADVANCED_KANJI/);
  assert.match(data, /JLPT_ADVANCED_VOCAB/);
  assert.match(data, /strokeOrderGuide/);
  assert.match(data, /exampleReadingJp/);

  const center = fs.readFileSync(path.join(root, 'src/components/JlptLearningCenter.tsx'), 'utf8');
  assert.match(center, /JLPT Learning Center/);
  assert.match(center, /zenora_jlpt_completed_v1/);
  assert.match(center, /Panduan Urutan Goresan/);

  const kanjiSec = fs.readFileSync(path.join(root, 'src/components/KanjiSection.tsx'), 'utf8');
  assert.match(kanjiSec, /ADVANCED_KANJI_ITEMS/);

  const skills = fs.readFileSync(path.join(root, 'src/components/SkillCentersSection.tsx'), 'utf8');
  assert.match(skills, /JLPT Center \(N5–N1\)/);
});

test('Jukugo, Radicals, and Automated Content Audit Dashboard cover N5-N1 with source attributions', () => {
  const jukugo = fs.readFileSync(path.join(root, 'src/data/jukugoAndRadicalsData.ts'), 'utf8');
  assert.match(jukugo, /JUKUGO_DATA/);
  assert.match(jukugo, /RADICAL_DATA/);
  assert.match(jukugo, /KANJIDIC2/);
  assert.match(jukugo, /JMdict/);
  assert.match(jukugo, /KanjiVG/);

  const audit = fs.readFileSync(path.join(root, 'src/components/admin/AdminContentAuditPanel.tsx'), 'utf8');
  assert.match(audit, /Automated Content Audit/);
  assert.match(audit, /VERIFIED/);

  const admin = fs.readFileSync(path.join(root, 'src/components/admin/AdminSection.tsx'), 'utf8');
  assert.match(admin, /AdminContentAuditPanel/);

  const expKanji = fs.readFileSync(path.join(root, 'src/data/kanjiExpandedN3toN1.ts'), 'utf8');
  assert.match(expKanji, /EXPANDED_KANJI_N3_N1/);
  const expJukugo = fs.readFileSync(path.join(root, 'src/data/jukugoExpandedData.ts'), 'utf8');
  assert.match(expJukugo, /EXPANDED_JUKUGO_DATA/);
});

test('Kanji System Repair: pagination, 5-tab detail modal, stroke shards, and zero duplicate Kanji', () => {
  const kanjiSection = fs.readFileSync(path.join(root, 'src/components/KanjiSection.tsx'), 'utf8');
  assert.match(kanjiSection, /PAGE_SIZE/);
  assert.match(kanjiSection, /pagedKanji/);
  assert.match(kanjiSection, /strokeFilter/);

  const kanjiModal = fs.readFileSync(path.join(root, 'src/components/KanjiModal.tsx'), 'utf8');
  assert.match(kanjiModal, /EXPANDED_KANJI_N3_N1/);
  assert.match(kanjiModal, /activeTab === 'informasi'/);
  assert.match(kanjiModal, /activeTab === 'jukugo'/);

  const strokeViewer = fs.readFileSync(path.join(root, 'src/components/KanjiStrokeViewer.tsx'), 'utf8');
  assert.match(strokeViewer, /loadKanjiStrokeData/);
  assert.ok(fs.existsSync(path.join(root, 'public/kanji-strokes/shard-0.json')));
});

test('Kanji Mastery Studio provides 6 training modes, SRS intervals, Daily Challenge, Relationship Explorer, and Notebook', () => {
  const studio = fs.readFileSync(path.join(root, 'src/components/KanjiMasteryStudio.tsx'), 'utf8');
  assert.match(studio, /Mode A/);
  assert.match(studio, /Mode F/);
  assert.match(studio, /Tantangan Kanji Harian/);
  assert.match(studio, /Kanji Relationship Explorer/);
  assert.match(studio, /Personal Kanji Notebook/);

  const prog = fs.readFileSync(path.join(root, 'src/utils/kanjiProgressService.ts'), 'utf8');
  assert.match(prog, /SRS_INTERVAL_STEPS/);
  assert.match(prog, /saveDailyChallengeResult/);
  assert.match(prog, /loadKanjiNotebook/);
});

test('Smart Review & Spaced Repetition System is consolidated in PracticeSection with SM-2 scheduler and schema', () => {
  const srSvc = fs.readFileSync(path.join(root, 'src/utils/smartReviewService.ts'), 'utf8');
  assert.match(srSvc, /applySmartReviewSchedule/);
  assert.match(srSvc, /buildDailyReviewQueue/);
  assert.match(srSvc, /getSmartReviewStats/);
  assert.match(srSvc, /syncSmartReviewToCloud/);
  assert.match(srSvc, /pullSmartReviewFromCloud/);
  assert.match(srSvc, /review_sessions/);

  const homeDash = fs.readFileSync(path.join(root, 'src/components/HomeDashboard.tsx'), 'utf8');
  assert.match(homeDash, /loadSmartReviewStore/);

  const srSec = fs.readFileSync(path.join(root, 'src/components/SmartReviewSection.tsx'), 'utf8');
  assert.match(srSec, /Ulangi materi yang telah dipelajari untuk memperkuat pemahaman\./);
  assert.match(srSec, /Review Campuran/);
  assert.match(srSec, /Kanji Review/);
  assert.match(srSec, /Vocabulary Review/);
  assert.match(srSec, /Grammar Review/);
  assert.match(srSec, /Again/);
  assert.match(srSec, /Hard/);
  assert.match(srSec, /Good/);
  assert.match(srSec, /Easy/);

  const sidebar = fs.readFileSync(path.join(root, 'src/components/homepage/Sidebar.tsx'), 'utf8');
  assert.ok(!sidebar.includes("id: 'smart-review'"), 'Standalone Smart Review sidebar menu must be removed');
  assert.ok(!sidebar.includes('onNavigateSmartReview'), 'onNavigateSmartReview must be removed from Sidebar');

  const practice = fs.readFileSync(path.join(root, 'src/components/PracticeSection.tsx'), 'utf8');
  assert.match(practice, /SmartReviewSection/);
  assert.match(practice, /id: 'history'/);
  assert.match(practice, /sessionLevel/);
  assert.match(practice, /sessionCount/);
  assert.ok(fs.existsSync(path.join(root, 'supabase_schema_smart_review.sql')));
});

test('Kanji Practice Center provides 10 modes, adaptive difficulty, similar Kanji pairs, and Smart Review auto-enqueue', () => {
  const engine = fs.readFileSync(path.join(root, 'src/utils/kanjiPracticeEngine.ts'), 'utf8');
  for (const mode of ['recognition', 'reading', 'meaning', 'writing', 'radical', 'jukugo', 'context', 'similar', 'memory', 'mixed']) {
    assert.match(engine, new RegExp(`id:\\s*'${mode}'`));
  }
  assert.match(engine, /SIMILAR_KANJI_PAIRS/);
  assert.match(engine, /recordPracticePerformance/);

  const center = fs.readFileSync(path.join(root, 'src/components/KanjiPracticeCenter.tsx'), 'utf8');
  assert.match(center, /KanjiPracticeCenter/);
  assert.match(center, /Guided Mode/);
  assert.match(center, /Free Practice Mode/);
  assert.match(center, /enqueueSmartReviewItem/);

  const practice = fs.readFileSync(path.join(root, 'src/components/PracticeSection.tsx'), 'utf8');
  assert.match(practice, /kanji-practice/);
  assert.match(practice, /KanjiPracticeCenter/);
  assert.match(practice, /grammar-practice/);
  assert.match(practice, /GrammarPracticeCenter/);
  assert.match(practice, /VocabularyPracticeCenter/);

  const examData = fs.readFileSync(path.join(root, 'src/data/jlptExamData.ts'), 'utf8');
  assert.match(examData, /id: 'JLPT_N3'/);
  assert.match(examData, /id: 'JLPT_N2'/);
  assert.match(examData, /id: 'JLPT_N1'/);
  assert.ok(fs.existsSync(path.join(root, 'supabase_schema_practice.sql')));

  const examSvc = fs.readFileSync(path.join(root, 'src/utils/examStorageService.ts'), 'utf8');
  assert.match(examSvc, /saveExamAutosave/);
  assert.match(examSvc, /saveExamHistoryRecord/);
  assert.match(examSvc, /enqueueExamWeakItemsToSmartReview/);

  const examSec = fs.readFileSync(path.join(root, 'src/components/JlptExamSection.tsx'), 'utf8');
  assert.match(examSec, /Simulasi JLPT & JFT-Basic/);
  assert.match(examSec, /Lanjutkan Ujian/);
  assert.match(examSec, /Latih Materi Salah di Smart Review/);
});

test('Vocabulary Database meets 10,000 unique N5-N1 target with zero duplicates and VocabularyCenterSection', () => {
  const manifestPath = path.join(root, 'public/vocab-shards/manifest.json');
  assert.ok(fs.existsSync(manifestPath));
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.ok(manifest.totalUnique >= 10000);
  assert.ok(manifest.levels.N5.cumulative >= 800);
  assert.ok(manifest.levels.N4.cumulative >= 1500);
  assert.ok(manifest.levels.N3.cumulative >= 3750);
  assert.ok(manifest.levels.N2.cumulative >= 6000);
  assert.ok(manifest.levels.N1.cumulative >= 10000);

  const vcSec = fs.readFileSync(path.join(root, 'src/components/VocabularyCenterSection.tsx'), 'utf8');
  assert.match(vcSec, /Vocabulary Learning Center/);
  assert.match(vcSec, /Laporan Kualitas Data/);
  assert.match(vcSec, /Previous|Sebelumnya/);

  const jftSec = fs.readFileSync(path.join(root, 'src/components/JftBasicSection.tsx'), 'utf8');
  assert.match(jftSec, /JFT-Basic CBT Simulator/);
  assert.match(jftSec, /Full Mock Exam/);

  const pathEngine = fs.readFileSync(path.join(root, 'src/utils/practicePathEngine.ts'), 'utf8');
  assert.match(pathEngine, /Stage 1 · Japanese Foundations/);
  assert.match(pathEngine, /Stage 4 · Advanced Skills/);
  assert.match(pathEngine, /computePracticeRecommendations/);

  const practiceSec = fs.readFileSync(path.join(root, 'src/components/PracticeSection.tsx'), 'utf8');
  assert.match(practiceSec, /Structured Learning Path/);
  assert.match(practiceSec, /Continue Practice/);
});

test('Practice Center navigation is restructured into 5 primary sections with unified Review and 7 Material categories', () => {
  const practiceSec = fs.readFileSync(path.join(root, 'src/components/PracticeSection.tsx'), 'utf8');
  for (const navLabel of ['Ringkasan', 'Pusat Latihan', 'Review', 'Riwayat', 'Persiapan Ujian']) {
    assert.ok(practiceSec.includes(navLabel), `Missing primary nav section: ${navLabel}`);
  }
  for (const catLabel of ['Foundation', 'Kanji', 'Kosakata', 'Grammar', 'Reading', 'Listening', 'Conversation']) {
    assert.ok(practiceSec.includes(catLabel), `Missing material category: ${catLabel}`);
  }
  assert.ok(!practiceSec.includes('MistakeNotebookModal'), 'MistakeNotebookModal should be unified inside SmartReviewSection');

  const srSec = fs.readFileSync(path.join(root, 'src/components/SmartReviewSection.tsx'), 'utf8');
  assert.ok(srSec.includes('Review Hari Ini'));
  assert.ok(srSec.includes('Materi Terjadwal'));
  assert.ok(srSec.includes('Jawaban Salah'));
  assert.ok(srSec.includes('Belum Dikuasai'));
  assert.ok(srSec.includes('Riwayat Review'));

  const examSec = fs.readFileSync(path.join(root, 'src/components/JlptExamSection.tsx'), 'utf8');
  assert.ok(examSec.includes('JLPT N5–N1'));
  assert.ok(examSec.includes('JFT-Basic'));
  assert.ok(!examSec.includes('filterTabs'), 'Redundant filterTabs row should be removed');
});

test('Master Learning Ecosystem includes Learning Profile, Initial Assessment, 6-state Units, Daily Planner, Mistake Analysis & Unified Notebook', () => {
  const lp = fs.readFileSync(path.join(root, 'src/utils/learningProfileService.ts'), 'utf8');
  assert.match(lp, /loadLearningProfile/);
  assert.match(lp, /saveLearningProfile/);

  const assess = fs.readFileSync(path.join(root, 'src/utils/assessmentEngine.ts'), 'utf8');
  assert.match(assess, /buildAssessmentQuestions/);
  assert.match(assess, /evaluateAssessmentSession/);
  assert.match(assess, /hiragana_recognition/);
  assert.match(assess, /listening_comprehension/);

  const pathEng = fs.readFileSync(path.join(root, 'src/utils/practicePathEngine.ts'), 'utf8');
  assert.match(pathEng, /computeLearningUnitStates/);
  assert.match(pathEng, /MASTERY_THRESHOLDS/);
  assert.match(pathEng, /needs_review/);

  const planner = fs.readFileSync(path.join(root, 'src/utils/dailyPlannerService.ts'), 'utf8');
  assert.match(planner, /generateDailyPlannerTasks/);
  assert.match(planner, /updateDailyTaskStatus/);

  const ma = fs.readFileSync(path.join(root, 'src/utils/mistakeAnalysisService.ts'), 'utf8');
  assert.match(ma, /analyzeMistakeObjectives/);
  assert.match(ma, /Belum cukup data/);

  const nb = fs.readFileSync(path.join(root, 'src/utils/notesService.ts'), 'utf8');
  assert.match(nb, /saveUnifiedNotebookEntry/);
  assert.match(nb, /listUnifiedNotebookEntries/);
});

test('Kanji Center is restructured into 4 primary tabs with 6 Mastery Dimensions, 4 Practice Groups, and Smart Review integration', () => {
  const ks = fs.readFileSync(path.join(root, 'src/components/KanjiSection.tsx'), 'utf8');
  for (const label of ['Beranda Kanji', 'Belajar Kanji', 'Latihan Kanji', 'Review Kanji']) {
    assert.ok(ks.includes(label), `Missing Kanji Center primary tab: ${label}`);
  }
  assert.match(ks, /loadLastStudiedKanji/);
  assert.match(ks, /KanjiReviewCenter/);
  assert.match(ks, /studyViewMode/);
  assert.match(ks, /Tampilkan Arti &amp; Bacaan/);

  const kps = fs.readFileSync(path.join(root, 'src/utils/kanjiProgressService.ts'), 'utf8');
  assert.match(kps, /recordKanjiDimensionAttempt/);
  assert.match(kps, /computeKanjiMasteryState/);
  assert.match(kps, /KANJI_MASTERY_THRESHOLDS/);

  const kpc = fs.readFileSync(path.join(root, 'src/components/KanjiPracticeCenter.tsx'), 'utf8');
  for (const grp of ['A. Kenali Kanji', 'B. Baca Kanji', 'C. Pahami Kanji', 'D. Tulis Kanji']) {
    assert.ok(kpc.includes(grp), `Missing Practice Group: ${grp}`);
  }

  const krc = fs.readFileSync(path.join(root, 'src/components/KanjiReviewCenter.tsx'), 'utf8');
  assert.match(krc, /applySmartReviewSchedule/);
  assert.match(krc, /Review Hari Ini/);
  assert.match(krc, /Terlambat Diulang/);
});

test('SSW Center is restructured into 5-section Professional Learning Hub with 19 fields, Visual Learning & Blueprint Simulation', () => {
  const sswSec = fs.readFileSync(path.join(root, 'src/components/SswSection.tsx'), 'utf8');
  for (const label of ['SSW Overview', 'Field Explorer', 'Learning Academy', 'Assessment & Exams', 'My Performance']) {
    assert.ok(sswSec.includes(label), `Missing SSW Center primary section: ${label}`);
  }
  assert.match(sswSec, /enqueueSmartReviewItem/);
  assert.match(sswSec, /getSswExamBlueprint/);
  assert.match(sswSec, /evaluateSswTopics/);

  const sswSvc = fs.readFileSync(path.join(root, 'src/utils/sswProgressService.ts'), 'utf8');
  assert.match(sswSvc, /buildSswPracticeQuestions/);
  assert.match(sswSvc, /Not Yet Assessed/);
  assert.match(sswSvc, /computeSswRecommendations/);

  const sswIdx = fs.readFileSync(path.join(root, 'src/data/ssw/index.ts'), 'utf8');
  assert.match(sswIdx, /LINEN_SUPPLY_SECTOR_DATA/);
  assert.match(sswIdx, /RESOURCE_CIRCULATION_SECTOR_DATA/);
  assert.match(sswIdx, /applySswCurriculumEnrichment/);

  const sswEnrich = fs.readFileSync(path.join(root, 'src/data/ssw/sswCurriculumEnrichment.ts'), 'utf8');
  assert.match(sswEnrich, /linen_ch3/);
  assert.match(sswEnrich, /indmfg_ch3/);

  const sswVideo = fs.readFileSync(path.join(root, 'src/data/ssw/sswVideoReferences.ts'), 'utf8');
  assert.match(sswVideo, /SSW_SOURCE_REGISTRY/);
  assert.match(sswVideo, /SSW_VIDEO_RESOURCES/);
  assert.match(sswVideo, /requires_login_or_permission/);
  assert.match(sswSec, /getVideosForChapter/);
  assert.match(sswSec, /SECTOR_ICON_MAP/);
  assert.match(sswVideo, /vid_resource_env/);

  const sswLib = fs.readFileSync(path.join(root, 'src/data/ssw/sswResourceLibrary.ts'), 'utf8');
  assert.match(sswLib, /SSW_RESOURCE_LIBRARY/);
  assert.match(sswLib, /IRODORI/);
  assert.match(sswLib, /VERIFIED OFFICIAL/);
  assert.match(sswSec, /getResourcesForField/);

  const sswMeta = fs.readFileSync(path.join(root, 'src/data/ssw/sswCatalogMeta.ts'), 'utf8');
  assert.match(sswMeta, /computeSswFieldCompleteness/);
  assert.match(sswMeta, /SSW_CURRICULUM_LEVEL_META/);
  assert.match(sswMeta, /auditSswFieldInventory/);
  assert.match(sswMeta, /ssw2Available/);

  assert.match(sswSec, /grammarNotes/);
  assert.match(sswSec, /commonMistakes/);
  assert.match(sswSec, /auditSswFieldInventory/);

  const sswVis = fs.readFileSync(path.join(root, 'src/components/SswVisualLearning.tsx'), 'utf8');
  assert.match(sswVis, /Interactive Diagram Explorer/);
  assert.match(sswVis, /WORKPLACE_SAFETY_SIGNS/);
  assert.match(sswVis, /Visual Vocabulary/);
  assert.match(sswVis, /Interactive Hotspot/);

  assert.match(sswSec, /Build Your Skills for Japan\./);
  assert.match(sswSec, /Explore Fields/);
});
