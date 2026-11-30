import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Fork workers timed out in local runs; threads are stable for this suite.
    pool: 'threads',
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
});
