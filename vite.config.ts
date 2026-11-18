/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // prose chunks are lazy per era, naming them here would glue them back together
          if (id.includes('generated/prose-')) return;
          // the globe and everything it draws arrive after first paint, three.js included
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('src/data/events')) return 'corpus';
          // only what first paint needs; d3, topojson and world-atlas ride with the lazy
          // screens that use them
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'vendor';
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
