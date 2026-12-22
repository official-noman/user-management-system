import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    // Make describe/it/expect available without explicit imports.
    globals: true,

    // Set env vars before any module-level code runs.
    // SESSION_SECRET must be present when jwt.ts is first imported
    // (it reads the var at module initialization time).
    env: {
      SESSION_SECRET: 'vitest-test-secret-do-not-use-in-production',
    },

    // Only scan src/ for unit tests — exclude Playwright spec files in playwright/.
    include: ['src/**/*.test.ts'],

    // Isolate modules between test files so module-level state
    // (e.g. JWT_SECRET, ENV_FEATURE_FLAGS) doesn't bleed across suites.
    isolate: true,
  },
});
