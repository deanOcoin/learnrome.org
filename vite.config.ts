/// <reference types="vitest/config" />
import { defineConfig, normalizePath, type Plugin } from 'vite';
import { earthUnderAssets } from './scripts/lib/earth-under-assets.mjs';

// the font is found only when the CSS is parsed; preloading it from the document starts it
// sooner, so the first paragraph is painted once, in its own face. without the preload the text
// is painted again when the font lands, and on a slow phone that is when the page counts as
// shown: 3.9 s against 2.8 s with it (Lighthouse mobile with throttling applied, 84 against 92;
// measured 2026-11-30, three runs each). at low priority, so the scripts that draw the page go
// down the line first: real throttling showed no difference between the two priorities, and
// Lighthouse's simulated run scored the default one a point lower. the Latin file only: the
// other scripts' files load if a page needs them. the build fails if it finds none, because a
// renamed file (the move to Inter's optical-size cut was one) otherwise drops the preload
// without a word, which is how the 3.9 s came about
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
            attrs: { rel: 'preload', href: `/${f}`, as: 'font', type: 'font/woff2', crossorigin: '', fetchpriority: 'low' },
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

// the dev server answers any file under the project by its path, and a checkout keeps notes
// beside the code that were never meant to be served. vite matches these against the full path,
// so they are anchored to this folder (glob characters in its name taken literally). vite sets
// import.meta.dirname to this file's folder when it loads the config
declare global {
  interface ImportMeta {
    readonly dirname: string;
  }
}
// normalizePath gives forward slashes on windows, where escaping a backslash would match nothing
const here = `${normalizePath(import.meta.dirname).replace(/[\\*?[\]{}()!+@]/g, '\\$&')}/`;

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts(), earthUnderAssets(), devStyles()],
  // one cache per dev server, so builders working side by side don't rewrite each other's
  // pre-bundled modules under a running page
  cacheDir: (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.VITE_CACHE_DIR || 'node_modules/.vite',
  server: {
    // builds and screenshots written into .cache and .claude must not reload every open dev page
    watch: { ignored: ['**/.cache/**', '**/.claude/**'] },
    fs: {
      // vite's own list first: setting deny replaces it rather than adding to it
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', `${here}*.md`, `${here}{.cache,.claude,.wrangler,deploy,failover}/**`],
    },
  },
  build: {
    // the oldest browsers the page really runs on, which is what Tailwind 4's stylesheet asks
    // for (color-mix, @property): measured on the 2.0.1 build. Vite's default named browsers
    // up to four years older (Safari 14, Firefox 78), which was never true
    target: ['es2022', 'safari16.4', 'chrome111', 'firefox128', 'edge111'],
    // the policy refuses data: images and fonts, so nothing may be inlined as one
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // prose chunks are lazy per era, naming them here would glue them back together
          if (id.includes('generated/prose-')) return;
          // the globe and everything it draws arrive after first paint, three.js included
          // three's core only: an addon the stories use rides with the stories, not with every globe
          if (id.includes('node_modules/three/build/')) return 'three';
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
    // the slowest test (globe.test.ts) takes half a second on a quiet machine and timed out at
    // the default five when agents ran suites side by side; a hang still fails, only later
    testTimeout: 20_000,
  },
});
