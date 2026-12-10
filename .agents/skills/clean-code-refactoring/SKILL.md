---
name: clean-code-refactoring
description: Refactors oversized components, removes dead code, eliminates duplicated logic, and standardizes TypeScript organization in ZENORA without altering business behavior. Activate when cleaning up modules, splitting large files, or standardizing naming and imports.
---

# Clean Code Refactoring (ZENORA)

## Responsibilities
- Identify and remove verified unused imports, dead variables, and duplicated logic across `src/components/`, `src/utils/`, and `src/services/`.
- Split oversized components (such as `SswSection.tsx`, `ChapterDetail.tsx`, `JlptExamSection.tsx`, `ProfileSection.tsx`) into focused sub-components and helpers in small, testable batches.
- Standardize naming: PascalCase for components, camelCase for utilities/services, `use` prefix for hooks.

## Execution Procedures
1. **Verify References First:** Search all imports, dynamic `React.lazy` calls, `scripts/`, and `tests/` before moving or deleting any file.
2. **Checkpoint:** Ensure clean Git state or small isolated batches before refactoring.
3. **Extract Pure Helpers:** Move pure calculations and data transformations out of JSX into `src/utils/`.
4. **Regress Test Every Batch:** Run `npm test`, `npm run build`, and `npm run verify:materi` after each batch.

## Quality Standards
- No behavioral regressions or altered `localStorage` persistence keys.
- Avoid over-fragmentation (do not split trivial JSX into unnecessary files).
- Replace avoidable `any` types with explicit interfaces.

## Validation Checklist
- [ ] Zero broken imports or unresolved paths.
- [ ] `npm test` and `npm run build` pass after every refactoring batch.
- [ ] `npm run verify:materi` confirms all 50 chapters, 424 Kanji, Kana, and 6 SSW sectors remain intact.

## Safety Requirements
- Never delete files solely because they lack static imports without checking runtime/script references.

## Expected Deliverables
- Modular, readable refactored files with a clear summary of moved/extracted symbols and test results.
