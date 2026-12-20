import { defineConfig, loadEnv } from 'vite';
import tailwind from '@tailwindcss/vite';

export default defineConfig(({ mode }) => ({
  plugins: [tailwind()],
  server: {
    host: '127.0.0.1',
    proxy: {
      '/graphql': loadEnv(mode, process.cwd(), 'BANK_').BANK_GRAPHQL_ORIGIN || 'http://127.0.0.1:8082',
    },
  },
}));
