# Portfolio site: design

Status: approved and built on 2026-12-22. Revised on 2026-12-24: the periodic table and the wave
bands above Contact were removed, because they competed with the thermal idea.

## Intent

A portfolio for Kuah Jian Ho, frontend software engineer, seen mostly by recruiters.
It should feel creative, fun and futuristic, and use Astro with an animation library.

The memorable part is the career story: a chemical engineer who worked on burner fuel
efficiency and drying ovens, and now builds web products. The visual idea comes from
that work: the site is seen through a thermal camera, and the visitor's cursor is the
heat source.

## Goals

- A recruiter knows name, role, current work and how to get in touch without scrolling.
- Real, live client sites are one click away.
- The site itself demonstrates what the resume claims: performance, accessibility, SEO.

## Non-goals

- No game: no XP, unlocks, achievements or hidden content (decided by Jian Ho).
- No CMS, blog, contact form or analytics in this version.

## What would make it a failure

- Content hidden behind an interaction or an animation that has to finish first.
- Slow or janky on a mid-range phone.
- Any claim that is not in the resume.

## Approaches considered

1. **Reactor**: lab-themed page with skills that combine into projects. Recommended at first.
2. **Star map**: ship flying between planets. Heavy, and recruiters must steer.
3. **Mission select**: game menu. Fast to scan, but a common look.

Jian Ho asked to remove the game. That rules out 2 and 3, which are games at heart. This
design keeps the lab idea from 1 and drops its mixing, XP and discoveries.

## Page

One scrolling page, plus a plain resume page.

1. **Opening**: name, headline, current job, one-line story, resume and email links over a live heat field
   that warms where the cursor or finger moves. Letters of the name widen as they heat up
   (thermal expansion), using a variable-width typeface.
2. **Work**: the exchange product (no link or screenshot), Last Rep Standing and Cutilah (personal
   projects), and the e-commerce storefront (labelled in development).
3. **Skills**: a plain list grouped as in the resume. Each skill links to the work that used it,
   only where the resume states the link.
4. **Experience**: a process-flow line that fills with heat on scroll, from chemical
   engineering to today. All text is readable whether or not the line has filled.
5. **Contact**: email, LinkedIn, GitHub.

`/resume`: clean, printable HTML version of the resume. Linked from every screen.

## Decisions made on Jian Ho's behalf

- Employer stays "Regulated Digital Assets Exchange", as in the resume.
- Phone number is not published anywhere on the site. The original PDF contains it, so the
  PDF is not offered for download; `/resume` is used instead.
- Photo: one placeholder slot, designed to look finished if it stays empty.

## Constraints

- Astro static output, TypeScript, content in one typed data file so edits need no layout work.
- GSAP with ScrollTrigger for motion. The heat field is a small WebGL shader, not Three.js,
  to keep the download small.
- Reduced-motion visitors get a still heat image and no scroll effects.
- No WebGL or no JavaScript: a static gradient and the full content.
- Keyboard usable, visible focus, WCAG AA text contrast.
- Page metadata, Open Graph tags and Person structured data.

## Left to the builder

Typefaces, exact colours, spacing, component structure and animation timing.

## Done means

- Production build passes.
- Checked in a real browser at desktop and phone widths, with reduced motion on, and by keyboard.
- All external links open the right site.
- Every fact on the site matches the resume.
