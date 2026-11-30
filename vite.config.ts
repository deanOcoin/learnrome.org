/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';

// the font is found only when the CSS is parsed; preloading it from the document starts it
// alongside the scripts, so the first paragraph paints in its own face sooner. the Latin file
// only: the other scripts' files load if a page needs them. the build fails if it finds none,
// because a renamed file (the move to Inter's optical-size cut was one) otherwise drops the
// preload without a word
function preloadFonts(): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const fonts = Object.keys(ctx.bundle ?? {}).filter((f) => /inter-latin-(?:opsz|wght)-normal.*\.woff2$/.test(f));
        if (ctx.bundle && fonts.length === 0) throw new Error('preload-fonts: no Latin Inter file in the bundle to preload');
        return {
          html,
          tags: fonts.map((f) => ({
            tag: 'link',
            attrs: { rel: 'preload', href: `/${f}`, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head' as const,
          })),
        };
      },
    },
  };
}
// the dev server injects CSS in <style> tags, which the page's policy (index.html) refuses;
// it gets 'unsafe-inline' for styles while developing, and the built page never does
function devStyles(): Plugin {
  return {
    name: 'dev-styles',
    apply: 'serve',
    transformIndexHtml: (html) => {
      const out = html.replace("style-src 'self';", "style-src 'self' 'unsafe-inline';");
      // an edit to the policy that moves this text would otherwise leave the dev server unstyled
      if (out === html) throw new Error("dev-styles: style-src 'self'; not found in index.html's policy");
      return out;
    },
  };
}
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts(), devStyles()],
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
