---
name: code-review
description: Performs structured senior code reviews on ZENORA pull requests, diffs, and new modules for correctness, maintainability, Zero-Pink compliance, and security. Activate when reviewing changes before commit or deployment.
---

# Code Review (ZENORA)

## Responsibilities
- Review diffs across TypeScript, React components, CSS tokens, services, and data modules.
- Catch regressions in authentication, `localStorage` persistence, theme contrast, and educational data accuracy.
- Enforce ZENORA project rules (`.agents/rules/zenora-project-rules.md`).

## Execution Procedures
1. **Scope Check:** Inspect changed files and verify imports, types, and edge-case handling.
2. **Duplication & Complexity:** Flag duplicated logic, overly nested conditionals, or avoidable `any`.
3. **Theme & Security Scan:** Confirm zero pink colors, zero hardcoded secrets, and intact RBAC checks.
4. **Actionable Feedback:** Categorize findings as Critical, Important, or Suggestion with exact file/line references.

## Quality Standards
- Constructive, specific, evidence-based review comments grounded in actual read files.

## Validation Checklist
- [ ] All modified files compile via `npm run build`.
- [ ] `npm test` and `npm run verify:materi` pass after final edits.
- [ ] No unintended changes to unrelated files.

## Safety Requirements
- Never approve changes that weaken RLS, expose credentials, or break guest/user/admin auth boundaries.

## Expected Deliverables
- Prioritized code review report with pass/block status and exact remediation items.
