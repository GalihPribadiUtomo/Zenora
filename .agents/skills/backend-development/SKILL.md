---
name: backend-development
description: Builds and maintains ZENORA service integrations, cloud sync logic, auth state handling, and optional serverless API contracts without exposing credentials. Activate when modifying syncService.ts, inviteService.ts, aiTutorService.ts, or server-side endpoints.
---

# Backend Development (ZENORA)

## Responsibilities
- Maintain reliable client-to-backend integration in `src/services/syncService.ts`, `src/services/inviteService.ts`, and `src/services/aiTutorService.ts`.
- Design secure serverless endpoint contracts (e.g., `VITE_AI_API_ENDPOINT`) with rate limiting, input validation, and graceful local fallbacks.
- Preserve guest mode (`localStorage`-only) and authenticated cloud sync without data loss.

## Execution Procedures
1. **Audit Service Contracts:** Read `src/lib/supabase.ts` and the target service before changing payloads or auth checks.
2. **Error Handling & Fallbacks:** Handle offline states, missing env vars (`isSupabaseConfigured`), and API failures gracefully without crashing UI.
3. **Secret Hygiene:** Keep all private API keys and `service_role` tokens strictly server-side.

## Quality Standards
- Predictable typed return values and non-blocking error recovery.
- Conflict-safe cloud merge logic (`pullAndMergeFromCloud`, `syncAllToCloud`).

## Validation Checklist
- [ ] No hardcoded secrets, tokens, or `service_role` keys in `src/`.
- [ ] Guest mode, Email/Password, and Google OAuth flows remain intact.
- [ ] `npm test` and `npm run build` pass.

## Safety Requirements
- Never bypass `adminAuth.ts` backend RBAC or weaken session checks.

## Expected Deliverables
- Typed, resilient service modules or backend endpoint specifications with verified fallback behavior.
