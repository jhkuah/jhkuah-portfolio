# Thermal Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fast, accessible Astro portfolio for Kuah Jian Ho, seen through a thermal camera.

**Architecture:** Static Astro pages render all content from one typed data file. Pure TypeScript modules hold the maths (heat, letter widths, pipe geometry) and are unit tested; thin browser scripts connect them to WebGL, GSAP and the DOM. The page is complete without JavaScript.

**Tech Stack:** Astro 7, TypeScript 6 (`@astrojs/check` does not support 7), GSAP 3 with ScrollTrigger, WebGL2, Vitest, Anybody (width axis) and Atkinson Hyperlegible Next.

**Spec:** `docs/superpowers/specs/2026-12-22-portfolio-design.md`

## Global Constraints

- No game elements. No content hidden behind an interaction.
- Phone number never appears in source or output. The original PDF is not shipped.
- Employer is "Regulated Digital Assets Exchange".
- Every fact comes from the resume.
- Reduced motion: still heat image, no scroll effects.
- No WebGL or JavaScript: static background and full content.
- WCAG AA contrast, visible focus, keyboard usable. Unprompted motion ends within 5 seconds (WCAG 2.2.2).
- Not a Git repository and no commit was requested, so there are no commit steps.

## Visual system

| Token | Value | Use |
|---|---|---|
| cold | `#130d3d` | page |
| dusk | `#2b1a6b` | lines, raised cells |
| plum | `#7b1f8f` | heat |
| ember | `#c8325f` | heat |
| flame | `#f0713a` | heat |
| glow | `#fbbd3b` | selected, focus |
| white-hot | `#fff4d6` | text on cold, contact section |

- The name fills the full line. Hot letters widen and cold ones narrow, so the total never changes and never overflows.
- Skills columns align to the bottom, which gives the outline of a periodic table; the detail panel sits in the gap.
- Parallel pipes in Experience mean roles that overlapped in time.
- Contact is the white-hot end of the scale.

## Review Focus

1. Very narrow phone (320px): name and skills fit with no sideways scroll.
2. Font loads late or fails: name is readable and does not overflow.
3. Skill with no project in the resume (Pinia, Vite, CI/CD, Claude Code, Vitest): says so honestly, no empty panel.
4. Window resized or phone rotated: heat field, name and pipes realign.
5. Printing `/resume`: no navigation or dark background, readable on A4.

---

### Task 1: Project and content

**Files:** `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/data/resume.ts`, `src/data/resume.test.ts`

**Produces:** `person`, `work: Work[]`, `skillGroups: SkillGroup[]`, `experience: Role[]`, `education: Course[]`, `workForSkill(id: string): Work[]`

- [ ] Test: every `Work.skills` id exists in `skillGroups`; skill symbols are unique; `workForSkill('astro')` returns 4 items; `workForSkill('pinia')` returns none; serialised data has no phone number.
- [ ] Implement the data, then `npm test` passes.

### Task 2: Heat, letter and pipe maths

**Files:** `src/lib/heat.ts`, `src/lib/letters.ts`, `src/lib/pipes.ts`, `src/lib/palette.ts`, and a test beside each of the first three

**Produces:**
- `class HeatField { constructor(cols, rows); cells: Float32Array; warm(x, y, radius, amount): void; step(): number; sample(u, v): number }`; `step` returns the largest change
- `solveWidths(glyphs: Glyph[], heat: number[], target: number): number[]` with `Glyph = { narrow: number; normal: number; wide: number }` (advance at width 50, 100, 150)
- `pipePaths(nodes: PipeNode[], end: number): string[]`

- [ ] Test heat: stays within 0 and 1; spreads; cools to nothing; settles under a steady source; out-of-range samples are safe.
- [ ] Test letters: widths stay within 50 and 150; total advance equals target when reachable; hotter letter is wider; unreachable targets clamp.
- [ ] Test pipes: one trunk for a single column; a branch leaves and rejoins for a parallel role; the last branch runs to `end`.
- [ ] Implement, then `npm test` passes.

### Task 3: Pages and components

**Files:** `src/layouts/Base.astro`, `src/styles/global.css`, `src/pages/{index,resume,404}.astro`, `src/components/{Header,Hero,Work,Skills,Experience,Contact,Portrait,ThermalFilter}.astro`, `src/assets/work/*`

- [ ] Capture screenshots of the three live sites.
- [ ] Build every section with JavaScript off as the baseline.
- [ ] `Portrait` uses `src/assets/portrait.{jpg,png,webp}` when present, otherwise a drawn thermal silhouette.
- [ ] `npm run build` and `astro check` pass.

### Task 4: Motion

**Files:** `src/scripts/{hero,skills,experience,lens,scale,contact}.ts`

- [ ] Hero: opening sweep, then settle and stop the frame loop; pointer wakes it.
- [ ] Work: thermal lens follows the pointer over true-colour screenshots.
- [ ] Experience: heat runs down the pipes with scroll.
- [ ] Everything is set up through `gsap.matchMedia`, so reduced motion gets none of it.

### Task 5: Verify

- [ ] Browser checks at 1440, 768, 390 and 320 wide, reduced motion, JavaScript off, keyboard only, print.
- [ ] Automated accessibility scan, contrast included.
- [ ] Facts compared with the resume, external links requested, phone number searched for in `dist`.
