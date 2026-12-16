import { defineConfig } from 'vitest/config';
import { getTestDbUrl } from './tests/testDbUrl.js';

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: ['./tests/globalSetup.ts'],
    env: { APP_ENV: 'test', NODE_ENV: 'test', DATABASE_URL: getTestDbUrl() },
    fileParallelism: false,
  },
});
