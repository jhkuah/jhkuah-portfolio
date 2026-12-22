import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  // Address used in canonical and social preview links. Keep it in step with `routes` in wrangler.jsonc.
  site: process.env.SITE_URL || 'https://jhkuah.com',
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Anybody',
      cssVariable: '--font-display',
      optimizedFallbacks: false,
      fallbacks: ['Arial Narrow', 'Avenir Next Condensed', 'Roboto Condensed', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2'],
            weight: '100 900',
            stretch: '50% 150%',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Atkinson Hyperlegible Next',
      cssVariable: '--font-text',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: [
              '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2',
            ],
            weight: '200 800',
            style: 'normal',
          },
        ],
      },
    },
  ],
  vite: {
    build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] },
  },
});
