# Jian Ho's portfolio

A static Astro site, seen through a thermal camera. The visitor's pointer is the heat source.

## Run it

```bash
npm install
npm run dev
```

`npm run build` checks types and builds to `dist/`. `npm test` runs the unit tests. Needs Node 22.23.4 or later.

`npm run test:browser` builds the site and tries the interactive parts in a real browser. Run `npx playwright install chromium` once first.

## Change things

| To change | Edit |
| --- | --- |
| Any text, job, project or skill | `src/data/resume.ts` (updates the home page and `/resume`) |
| Your photo | Add `src/assets/portrait.jpg` (or `.png`, `.webp`). It replaces the silhouette by itself. |
| Project screenshots | `src/assets/work/` |
| Colours | `src/styles/global.css` and `src/lib/palette.ts`, which must match (a test checks) |
| Social preview image | `public/og.jpg` |

Everything in `resume.ts` is public. The phone number is left out on purpose, and publishing stops if one turns up on any page.

## Publish it

The site runs as a Cloudflare Worker that only serves static files. Settings are in `wrangler.jsonc`.

```bash
npm run deploy
```

This runs the unit tests, checks types, builds, looks for phone numbers in the finished pages, then publishes. Any failure stops it. If Cloudflare asks you to sign in, run `npx wrangler login` first.

Do not add a long cache time for `/_astro/`. For a few seconds after publishing, new files can be missing in some places, and browsers would keep that error for as long as the cache time says.

The site lives at https://jhkuah.com. To move it, change `routes` in `wrangler.jsonc` and `site` in `astro.config.mjs`, which link previews and canonical links use.

## How it works

- `src/lib/heat.ts`: grid of temperatures that spread, rise and cool.
- `src/lib/letters.ts`: shares the width of the name between its letters, so hot ones expand and the line never overflows.
- `src/lib/pipes.ts`: draws the career as pipework. Roles held at the same time run in parallel.
- `src/scripts/`: connects those to WebGL, GSAP and the page.

Visitors who prefer reduced motion get a still image and no scroll effects. The page also works without JavaScript or WebGL.
