import { defineConfig, devices } from '@playwright/test';

const address = 'http://localhost:4399';

/** Browser tests for the built site. Named .e2e.ts so `npm test` (Vitest) leaves them alone. */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  outputDir: './node_modules/.cache/playwright',
  fullyParallel: true,
  // The tests time real animation, so leave the processor some room.
  workers: 3,
  use: { ...devices['Desktop Chrome'], baseURL: address },
  webServer: {
    // --ignore-lock keeps the server in the foreground, beside any preview that is already open.
    command: 'npm run build && npm run preview -- --port 4399 --ignore-lock',
    url: address,
    timeout: 120_000,
  },
});
