---
name: frontend-design
description: Designs and implements ZENORA React 19 + Tailwind CSS v4 UI components adhering to Midnight Ocean (Dark) and Luxury Arctic Blue (Light) themes and the strict Zero-Pink rule. Activate when building pages, cards, modals, responsive layouts, or fixing theme contrast issues.
---

# Frontend Design (ZENORA)

## Responsibilities
- Build responsive, accessible React 19 + Tailwind CSS v4 components using `lucide-react` icons and `src/components/ui/DesignSystem.tsx`.
- Enforce ZENORA's dual-theme CSS variables in `src/index.css`: **Midnight Ocean** (`#07111F`, `#0B1B30`, `#10243D`, `#F4F8FF`) and **Luxury Arctic Blue** (`#F3F7FC`, `#E3ECF8`, `#FFFFFF`, `#172A43`, `#205FB8`).
- Maintain strict **Zero-Pink** compliance (`pink-*`, `rose-*`, `fuchsia-*`, `#FF70C8` are forbidden).

## Execution Procedures
1. **Token Lookup:** Read `src/index.css` semantic variables (`--bg-surface`, `--bg-elevated`, `--text-primary`, `--text-secondary`, `--primary`, `--border-subtle`) before styling.
2. **Component Reuse:** Check `src/components/ui/DesignSystem.tsx` (`ZCard`, `ZBadge`, `ZButton`) and `src/components/common/` before creating new primitives.
3. **Japanese Typography:** Ensure Kanji, Furigana (`FuriganaText.tsx`), On'yomi, and Kun'yomi have high contrast in both Dark and Light modes.
4. **Responsiveness:** Verify layout behavior across mobile, tablet, and desktop breakpoints.

## Quality Standards
- Never hardcode permanent white text (`text-white`) on surfaces shared with Light Mode.
- Visible focus states, semantic HTML buttons/inputs, and Indonesian UI labels.

## Validation Checklist
- [ ] Zero-Pink test in `tests/zenora.test.mjs` passes.
- [ ] Both Dark Mode and Light Mode contrast and hierarchy are verified.
- [ ] `npm run build` compiles without TypeScript or CSS errors.

## Safety Requirements
- Do not redesign working layouts destructively or break existing modal/navigation triggers.

## Expected Deliverables
- Clean `.tsx` components using semantic CSS tokens, verified by `npm test` and `npm run build`.
