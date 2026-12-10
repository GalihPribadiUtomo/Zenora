# ZENORA Project Rules

These rules apply permanently to all development, refactoring, content updates, and AI-assisted engineering work on the **ZENORA Japanese Learning Platform** (`https://zenora-jp.vercel.app`).

## 1. Feature & Data Preservation
- **Preserve all existing working features.** Never delete, break, or replace working functionality (Kana, Minna no Nihongo Bab 1–50, Kanji N5–N4, Grammar N5–N1, Skill Centers, SSW 6 sectors, JLPT/JFT simulation, SRS, AI/Planner, Analytics, Profile, Admin) without explicit approval.
- **Preserve user data and learning progress.** Keep `localStorage` keys (`zenora_user_stats_v1`, `zenora_srs_deck_v1`, `zenora_mastered_grammar_v1`, `zenora_writing_diary_v1`, `zenora_study_plan_v1`, `zenora_qbank_stats_v1`, `zenora_ssw_progress_v1`) and cloud sync compatibility intact.
- **Never make destructive database changes without approval.** No `DROP`, `TRUNCATE`, or destructive schema migrations on Supabase without explicit owner approval and a verified backup.

## 2. Security & Secrets
- **Never expose secrets.** Never place `service_role` keys, AI provider API keys, passwords, or private tokens in frontend code (`src/`), client bundles, or public Git commits.
- **Maintain backend-only RBAC.** Admin privileges must always be verified via Supabase backend/RLS (`public.is_admin()`, `user.app_metadata?.role === 'admin'`), never via hardcoded frontend passcodes.

## 3. Architecture & Code Quality
- **Use modular and maintainable code.** Keep functions focused, avoid unnecessary `any`, and separate UI, business/curriculum data, and service layers.
- **Follow existing project architecture** (React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Supabase) unless an approved architectural change is necessary.

## 4. Visual Identity & Theme Rules
- **Design Palette:** Use **navy, blue, violet, and lavender** (`Midnight Ocean` for Dark Mode and `Luxury Arctic Blue` for Light Mode) via semantic CSS custom properties in `src/index.css`.
- **Zero-Pink Rule:** **Never use pink** (`pink-*`, `rose-*`, `fuchsia-*`, `#FF70C8`, or pink CSS variables) in any component, stylesheet, gradient, icon, or chart.

## 5. Educational & Verification Standards
- **Validate Japanese educational content.** Verify Kana, Kanji readings (On'yomi/Kun'yomi), meanings, Furigana, JLPT levels, and SSW terminology before publishing. Never claim unofficial practice questions are official JLPT exam items.
- **Test critical functionality after changes.** Run `npm test`, `npm run build` (`tsc -b && vite build`), and `npm run verify:materi` after meaningful code or data changes.
- **Never claim that a test passed unless it was actually executed** after the final edit with zero failures.
