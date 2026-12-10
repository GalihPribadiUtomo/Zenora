# ZENORA Architecture & Stack Reference

## Verified Technology Stack
- **Frontend:** React 19 (`^19.3.1`), TypeScript (`~7.0.2`), Vite 6 (`^6.2.0`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React (`^1.77.0`), `canvas-confetti`.
- **Japanese Assets:** `@madcat/kanjivg` (stroke SVG/order data), Web Speech API (`ja-JP` TTS + optional `SpeechRecognition`), HTML5 Canvas API (handwriting practice).
- **Backend & Cloud:** Supabase (`@supabase/supabase-js` `^2.119.2`) configured in `src/lib/supabase.ts` using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` / `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Hosting:** Vercel (`vercel.json` with Vite SPA rewrite and security headers).

## Key Directories & Modules
- `src/App.tsx`: Root shell, tab navigation (`beranda`, `kana`, `kotoba`, `kanji`, `grammar`, `skills`, `ai-planner`, `ssw`, `latihan`, `analitik`, `profil`, `admin`), lazy loading, auth/sync lifecycle.
- `src/data/`: Curriculum datasets (`kanaData.ts`, `kanjiData.ts`, `kotobaData.ts`, `grammarData.ts`, `skillCentersData.ts`, `questionBankData.ts`, `chapterVideos.ts`, `jlptExamData.ts`, `ssw/`, `materi/bab1.ts`..`bab50.ts`).
- `src/services/`: `syncService.ts`, `inviteService.ts`, `aiTutorService.ts`.
- `src/utils/`: `storage.ts`, `srsService.ts` (SM-2), `adaptiveEngine.ts`, `gamificationEngine.ts`, `adminAuth.ts`, `themeService.ts`, `notificationService.ts`, `exerciseGenerator.ts`, `audio.ts`.
- `scripts/verifyMateriIntegrity.mjs`: Verifies 50 Minna chapters, 424 Kanji, 155 Hiragana, 157 Katakana, and 6 SSW sectors.
- `tests/zenora.test.mjs`: Node built-in test runner (`node --test tests/zenora.test.mjs`).
