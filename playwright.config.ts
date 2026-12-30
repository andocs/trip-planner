import { defineConfig, devices } from "@playwright/test";
import { FAKE_URL } from "./e2e/fake-supabase";

const PORT = 3210;

/**
 * Smoke tests run the real app against an in-memory fake of Supabase (e2e/fake-supabase.ts),
 * so they need no project or network. Run: npm run test:e2e
 */
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices["iPhone 13"],
    browserName: "chromium",
    viewport: { width: 390, height: 844 },
    trace: "retain-on-failure",
    // Sheets move slowly on purpose; without motion every test starts on a sheet that is already in place.
    // e2e/sheet-motion.spec.ts turns motion on and tests it.
    contextOptions: { reducedMotion: "reduce" },
    // The production build registers a service worker (offline mode). Every test runs without it, so a worker can never
    // change what a test sees; e2e/offline.spec.ts switches it back on.
    serviceWorkers: "block",
  },
  webServer: {
    // E2E_SKIP_BUILD=1 reuses the last build in .next-e2e (only valid if no app code changed since that build).
    command: process.env.E2E_SKIP_BUILD ? `npx next start -p ${PORT}` : `npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/manifest.webmanifest`,
    reuseExistingServer: false,
    timeout: 400_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: FAKE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "e2e-anon-key",
      // e2e never talks to Google: no keys, whatever .env.local holds. The map shows its drawn stand-in.
      NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY: "",
      NEXT_PUBLIC_GOOGLE_MAP_ID: "",
      GOOGLE_MAPS_SERVER_KEY: "",
      NEXT_TELEMETRY_DISABLED: "1",
      NEXT_DIST_DIR: ".next-e2e",
    },
  },
});
