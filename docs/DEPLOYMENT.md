# Deployment

The build output in `dist/` is entirely static: HTML, JS, CSS, fonts, the
globe's imagery tiles (about 1,900 small WebP files, around 30 MB, of which a
visitor downloads only what their view needs) and a star catalogue. There is no
server, no database, no API, no analytics and no network call to anywhere but
the site itself. Any static host will serve it.

```bash
npm ci
npm run build      # regenerates the corpus, typechecks, then builds
npm run preview    # serve dist/ locally to check before shipping
```

---

## 1. The site's address (the one edit for another domain)

Social cards, canonical links and the sitemap need absolute addresses, and they
are written for `https://learnrome.org`. On another domain, change the four
lines in `index.html` that name it (`og:url`, `og:image`, `twitter:image`, the
canonical link) and the `Sitemap:` line in `public/robots.txt`, and build with
`SITE_URL=https://your-domain npm run build` so the reading pages and
`sitemap.xml` follow. The card image is `public/og.png` (1200×630).

`SITE_URL` has to be an `https` address (plain `http` is accepted for
`localhost` only) and only its origin is used: a path, a query or a login in it
is dropped, and a value that is not an address stops the build. The pages link
from the root (`/events/<id>/`), so a site kept under a sub-path is not
supported. The build's last line names the origin it wrote.

## 2. Response headers

The app sets what it can from a `<meta>` tag: a strict Content Security Policy
that locks every resource type to `'self'` (no inline styles, no `data:` images,
no workers). Three protections **cannot** be set that way and must be configured
on the host:

| Header | Value | Why |
|---|---|---|
| `X-Frame-Options` | `DENY` | `frame-ancestors` is ignored in meta CSP; without it the app can be framed for clickjacking |
| `X-Content-Type-Options` | `nosniff` | stops MIME sniffing |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | HTTPS only — add once the domain is confirmed on HTTPS |

A CSP can also be sent as a response header, with `frame-ancestors 'none'`
added. It does not replace the meta tag: the browser enforces both, and each
request has to pass both, so a header policy can only tighten what the meta tag
allows. Keep the two in step, and test any header change against every kind of
page the host serves before it goes out. Worth adding on the host as well:
`Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy:
same-origin`, which cost this build nothing.

## 3. Caching

Asset filenames are content-hashed, so:

- `/assets/*`: immutable, cache for a year.
  `Cache-Control: public, max-age=31536000, immutable`
- `/index.html`: must revalidate, or readers stay on an old build.
  `Cache-Control: no-cache`
- `/earth/*` and `/sky/*`: not hashed, but they only change when the imagery
  is rebuilt, which is rare. Cache them for a month and let the edge serve them:
  `Cache-Control: public, max-age=2592000, stale-while-revalidate=86400`.
  If you ever rebuild the tiles, rename the folder (and the path in
  `src/globe/engine.ts`) so nobody keeps an old mosaic.

The CSP needs nothing new for the globe: tiles, the manifest and the star file
are fetched from `'self'`, and decoded with `createImageBitmap`, no workers.

## 4. Routing

Single page, no client-side router. Deep links are query strings
(`/?e=cannae-216bce`), not paths, so **no SPA rewrite rule is needed** — every
request is for `/` or a real file. A catch-all rewrite to `index.html` is
unnecessary, and with one an address that is not there answers 200 with the
app instead of 404 with `404.html` (below).

`npm run build` also writes a plain reading page for every event at
`/events/<id>/` (`scripts/build-pages.mjs`): the same words as markup, for a
reader without WebGL or scripts and for anything that only reads HTML, each
linking to its place on the globe. They are real files (`events/<id>/index.html`),
so the host only has to serve a directory's `index.html`, which every static
host does. An address that has moved (`src/data/events/moved.ts`) gets a page
that sends its reader to the entry that tells it now.

The same step writes three more files:

- `events/index.html`, a contents page at `/events/`: every entry in order
  under its era, each row a date and a link to its reading page. Every reading
  page links to it from its foot.
- `404.html`, the page for an address that is not there. GitHub Pages,
  Cloudflare Pages and Netlify serve a root `404.html` with status 404 without
  being told to (Cloudflare Pages treats a build without one as a single-page
  app and answers every unknown path with `index.html`). A Cloudflare Worker
  that serves static assets needs `"not_found_handling": "404-page"` in its
  assets settings. A server you configure yourself has to be pointed at it; in
  nginx, `error_page 404 /404.html;`, and in Caddy 2.8 or newer:

  ```
  handle_errors 404 {
      rewrite * /404.html
      file_server
  }
  ```

  Its links all start at the root, so it reads the same from any path. It asks
  search engines not to index it.
- `sitemap.xml`, which lists the globe, the contents page and every reading
  page. Moved addresses are left out.

Serve all of these `no-cache` like `index.html`: they link the hashed
stylesheet of the build they came with.

The generator checks its input before it writes anything. Every event id and
both sides of every moved address must be lower-case letters and digits joined
by single hyphens, since they become folder names and link targets; the output
folder (`node scripts/build-pages.mjs <folder>`, `dist` by default) must be
inside the project, because its `events/` folder is replaced. A reading page
printed from the browser comes out as dark text on white.

---

## What is not in the production build

- The control-audit table (`?dev=audit`). It is behind `import.meta.env.DEV`,
  so it is dead code at build time and the component is never bundled —
  verified absent from `dist/`.
- Source maps. Vite does not emit them by default and they are not enabled.
- Any secret, key or credential. There are none; nothing to leak.

## Pre-flight

- `npm test`: every suite green
- `npx tsc -b`: clean
- `npm run build` ends by counting the reading pages it wrote, one per event,
  and naming the contents page, `404.html`, the sitemap and the site address
- Ask the host for an address that does not exist: it should answer 404 with
  the "Nothing at this address" page
- Open the build with `npm run preview` and check the globe draws. Without
  WebGL2 the app falls back to the old flat map, which is worth seeing once too
  (Chrome: `--disable-webgl`).
