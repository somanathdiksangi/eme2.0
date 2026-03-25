import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  base: '/',
  server: {
    port: 3000,
  },
  build: {
    outDir: 'build',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  plugins: [
    react(),
  ],
  css: {
    preprocessorOptions: {
      sass: {
        additionalData: `@import "./src/index.scss";`,
      },
    },
  },
  env: {
    BASE_URL: '/',
  },
});