---
name: performance-optimization
description: Optimizes ZENORA bundle size, Vite manualChunks, React lazy loading, rendering efficiency, and mobile responsiveness. Activate when analyzing build chunks, slow renders, or asset loading performance.
---

# Performance Optimization (ZENORA)

## Responsibilities
- Maintain optimal bundle splitting in `vite.config.ts` (`vendor-react`, `vendor-supabase`, `vendor-icons`, `data-kanjivg`, `data-kotoba`, `data-kanji`, `data-jlpt-exam`).
- Ensure heavy feature sections in `src/App.tsx` remain lazy-loaded via `React.lazy` and `Suspense`.
- Optimize large list rendering (424 Kanji, 2,910 Kotoba, 50 chapters) using `useMemo`, pagination, or filtering.

## Execution Procedures
1. **Measure First:** Run `npm run build` and inspect emitted chunk sizes in `dist/assets/`.
2. **Targeted Splitting:** Isolate large static datasets or heavy components without introducing circular chunk dependencies.
3. **Render Audit:** Check expensive computations inside React render paths and wrap with `useMemo`/`useCallback` where measurably beneficial.

## Quality Standards
- No degradation to initial page load or offline/localStorage responsiveness.
- Keep YouTube embeds lazy-loaded.

## Validation Checklist
- [ ] `npm run build` succeeds and chunk sizes remain well-balanced.
- [ ] All lazy-loaded tabs resolve cleanly without runtime errors.

## Safety Requirements
- Do not break `verifyMateriIntegrity.mjs` or `vite.config.ts` chunk rules when moving data files.

## Expected Deliverables
- Before/after chunk size metrics and verified optimization changes.
