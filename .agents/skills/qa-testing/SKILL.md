---
name: qa-testing
description: Designs and executes unit, integration, and data-integrity tests for ZENORA using Node's test runner, Vite build validation, and verifyMateriIntegrity.mjs. Activate when adding tests, verifying bug fixes, or running pre-release regression suites.
---

# QA & Testing (ZENORA)

## Responsibilities
- Maintain and expand `tests/zenora.test.mjs` using `node --test`.
- Run and verify `npm test`, `npm run build` (`tsc -b && vite build`), and `npm run verify:materi`.
- Validate critical user journeys: auth/guest mode, Kana, Minna Bab 1–50, Kanji 424, Grammar N5–N1, Skill Centers, SSW 6 sectors, SRS SM-2, and Analytics.

## Execution Procedures
1. **Write Focused Tests:** Add deterministic unit tests for new engines, datasets (unique IDs, schema completeness), and security/theme invariants.
2. **Execute Suite:** Run `npm test`, `npm run build`, and `npm run verify:materi` after the final edit.
3. **Honest Reporting:** Report exact pass/fail counts, skipped checks, and any environment-specific limitations (e.g., local `oxlint` binary availability).

## Quality Standards
- Never claim a test passed without executing it after the final code edit.
- Keep tests fast, deterministic, and independent of external network calls.

## Validation Checklist
- [ ] `npm test` reports 0 failures and 0 unintended skips.
- [ ] `npm run build` exits with code 0.
- [ ] `npm run verify:materi` prints `STATUS: ALL MATERI DATA 100% INTACT`.

## Safety Requirements
- Never relax assertions or delete failing tests just to force a green run.

## Expected Deliverables
- Updated `tests/zenora.test.mjs` cases and verbatim verification summary.
