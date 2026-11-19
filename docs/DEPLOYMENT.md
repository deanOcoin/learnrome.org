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

## 1. Set `og:image` (the one required edit)

`index.html` intentionally ships without `og:image`, because the tag needs an
absolute URL on the final origin — a relative path renders as a broken preview
card on every platform that unfurls links. Once the domain is known, add:

```html
<meta property="og:image" content="https://YOUR-DOMAIN/social.png" />
<meta name="twitter:image" content="https://YOUR-DOMAIN/social.png" />
```

and switch `twitter:card` from `summary` to `summary_large_image`. Put the
image in `public/` (1200×630 works everywhere).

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
harmless but unnecessary.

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
- Open the build with `npm run preview` and check the globe draws. Without
  WebGL2 the app falls back to the old flat map, which is worth seeing once too
  (Chrome: `--disable-webgl`).
