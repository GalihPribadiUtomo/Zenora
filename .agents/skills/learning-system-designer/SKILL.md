---
name: learning-system-designer
description: Designs and maintains ZENORA's SM-2 Spaced Repetition System, adaptive learning recommendations, study planner, and gamification mechanics. Activate when working on srsService.ts, adaptiveEngine.ts, gamificationEngine.ts, or HomeDashboard.tsx.
---

# Learning System Designer (ZENORA)

## Responsibilities
- Maintain the SM-2 SRS scheduler (`calculateSm2Schedule`, `getSrsRetentionStats`) in `src/utils/srsService.ts`.
- Refine adaptive study recommendations and learning paths in `src/utils/adaptiveEngine.ts`.
- Balance XP, levels, ranks, and daily/weekly missions in `src/utils/gamificationEngine.ts` so gamification supports rather than distracts from real learning.

## Execution Procedures
1. **Pure Logic First:** Keep scheduling, recommendation, and XP formulas as pure, deterministic functions in `src/utils/`.
2. **State Compatibility:** Preserve existing `SrsItem` and `UserStats` fields (`localStorage` backward compatibility).
3. **Test Edge Cases:** Verify `'again'`, `'hard'`, `'good'`, `'easy'` transitions, due-date math, and zero-activity states.

## Quality Standards
- Deterministic, unit-tested scheduling and scoring logic.
- Privacy-preserving defaults (no forced public leaderboards).

## Validation Checklist
- [ ] `srsService.ts`, `adaptiveEngine.ts`, and `gamificationEngine.ts` tests pass in `npm test`.
- [ ] `npm run build` succeeds.

## Safety Requirements
- Never reset or overwrite existing user SRS decks or streak history.

## Expected Deliverables
- Well-tested learning engine updates and clear explanation of scheduling/XP behavior.
