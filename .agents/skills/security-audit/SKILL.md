---
name: security-audit
description: Audits ZENORA for frontend secret exposure, Supabase RLS gaps, admin RBAC enforcement, XSS/injection risks, and Vercel HTTP security headers. Activate during security reviews, auth changes, or pre-deployment checks.
---

# Security Audit (ZENORA)

## Responsibilities
- Verify `src/utils/adminAuth.ts` enforces backend-only RBAC (`user.app_metadata?.role === 'admin'` and Supabase `is_admin()`) with zero hardcoded passcodes.
- Scan `src/` and build outputs for leaked secrets (`service_role`, AI API keys, private tokens).
- Audit `vercel.json` security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) and YouTube embed safety (`youtube-nocookie.com`).

## Execution Procedures
1. **Static Secret Scan:** Check `src/` and `.env` handling (`.gitignore` must exclude `.env`).
2. **Auth & Access Audit:** Inspect `inviteService.ts`, `adminAuth.ts`, `AuthModal.tsx`, and `supabase_schema.sql`.
3. **Input/Output Safety:** Check `dangerouslySetInnerHTML`, URL construction, and CSV/JSON export sanitization.

## Quality Standards
- Strict least-privilege access for `guest`, `user`, and `admin` roles.
- Zero secrets in client bundles or committed files.

## Validation Checklist
- [ ] `adminAuth.ts` and `aiTutorService.ts` secret-hygiene tests pass in `tests/zenora.test.mjs`.
- [ ] `vercel.json` headers are present and valid.
- [ ] `.env` is ignored by `.gitignore`.

## Safety Requirements
- Never bypass auth checks, CAPTCHAs, or RLS policies; report blockers directly.

## Expected Deliverables
- Security audit findings categorized by severity with concrete remediation steps.
