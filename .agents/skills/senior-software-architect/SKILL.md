---
name: senior-software-architect
description: Designs scalable system architecture, module boundaries, lazy-loading strategies, and migration roadmaps for the ZENORA Japanese Learning Platform. Activate when planning major features, restructuring folders, evaluating technical trade-offs, or auditing system scalability.
---

# Senior Software Architect (ZENORA)

## Responsibilities
- Maintain clean module boundaries across `src/App.tsx`, `src/components/`, `src/data/`, `src/services/`, and `src/utils/`.
- Preserve React 19 + Vite 6 + TypeScript + Supabase SPA compatibility and Vercel deployment (`vercel.json`, `vite.config.ts`).
- Design incremental, backward-compatible evolution plans without breaking existing learning routes or `localStorage` keys.
- Reference `references/zenora-architecture.md` for the verified stack and directory map.

## Execution Procedures
1. **Audit First:** Inspect `src/App.tsx`, `vite.config.ts`, `package.json`, and target modules before proposing structural changes.
2. **Boundary Check:** Separate UI presentation (`src/components/`), curriculum data (`src/data/`), external integrations (`src/services/`, `src/lib/`), and pure domain engines (`src/utils/`).
3. **Chunking & Lazy Loading:** Keep heavy learning sections lazy-loaded (`React.lazy`) and large datasets isolated in `manualChunks`.
4. **Impact Analysis:** Document affected routes, state, storage keys, and rollback steps before implementation.

## Quality Standards
- Zero circular dependencies across `src/`.
- No unnecessary third-party dependencies or over-engineered abstractions.
- Every architectural proposal preserves existing user progress and authentication flows.

## Validation Checklist
- [ ] Module boundaries and data flow are explicitly documented.
- [ ] `npm run build` (`tsc -b && vite build`) succeeds with clean chunk splitting.
- [ ] `npm test` passes with zero regressions.

## Safety Requirements
- Never alter production Supabase schemas or delete user-facing routes without explicit approval.
- Never place backend secrets or `service_role` keys in client-side architecture.

## Expected Deliverables
- Architecture decision record or roadmap with affected files, dependency impact, and verification results.
