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

The app sets what it can from `<meta>` tags in `index.html`, and the reading
pages copy them:

- A strict Content Security Policy. What the app uses (scripts, styles, images,
  fonts, fetches) is locked to `'self'` and everything else to `'none'`: no
  inline styles, no `data:` images, no workers, no frames, no `<base>`.
- Trusted Types, with no policy allowed (`require-trusted-types-for 'script';
  trusted-types 'none'`). Nothing in the app hands a string to `innerHTML` or
  to a script, so the browser refuses it outright if a later change ever does.
  The dev server runs under it too.
- `<meta name="referrer" content="no-referrer">`. The address names the open
  event (`/?e=cannae-216bce`), and without this every request the page makes,
  each imagery tile included, would carry it. In a page the tag wins over a
  `Referrer-Policy` header, so changing only the header changes nothing.

`src/lib/policy.test.ts` holds the policy's exact text and fails if
`index.html` or the reading pages drift from it.

Some protections **cannot** be set from a tag and must come from the host:

| Header | Value | Why |
|---|---|---|
| `X-Frame-Options` | `DENY` | `frame-ancestors` is ignored in meta CSP; without it the app can be framed for clickjacking |
| `X-Content-Type-Options` | `nosniff` | stops MIME sniffing |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` | HTTPS only. Add `preload` only when the domain is submitted to the preload list on purpose: it binds every subdomain and takes months to undo |

`public/_headers` is the full set, written for Cloudflare's static hosting (a
Worker with static assets, or Pages), which reads it from the build. On another
host, send the same values. It holds:

- the page's policy plus `frame-ancestors 'none'`, as a header. The browser
  enforces both, and each request has to pass both, so the header can only
  tighten what the tag allows. Sent as a header it also covers what carries no
  tag: the text files, the icon opened on its own, an error page.
- the three above, and `Referrer-Policy: no-referrer` to match the tag.
- `Permissions-Policy` turning off every feature browsers ship that the app does
  not use (36 of them: camera, reading the clipboard, fullscreen, geolocation and the
  rest; writing the clipboard is allowed for the site itself, for Share).
  Experimental names are left out, since one a browser later drops becomes a
  console warning on every page.
- `Cross-Origin-Opener-Policy: same-origin`, so a page that opened the site
  loses its hold on the tab.
- `Cross-Origin-Resource-Policy: same-origin`, so no other site can load the
  scripts or the tiles, except `/og.png` and `/favicon.svg`, which are
  `cross-origin` because other sites are meant to show them.
- `Origin-Agent-Cluster: ?1` and `X-Permitted-Cross-Domain-Policies: none`,
  which change nothing in a current browser and cost nothing.

Send these on every response, errors and redirects included. Keep the header
policy and the tag in step (`src/lib/hosting.test.ts` checks the file against
`index.html`), and test any header change against every kind of page the host
serves before it goes out. In `_headers`, a block that takes a header away
(`! Cache-Control`) has to come below the block that gave it.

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

It writes a page for every ruler too, at `/rulers/<id>/`, and a list of them at
`/rulers/`: who they were, how they came and went, the measures with what they
count and where they come from, and for the thirty-four with a story, the story
told as text and its questions. Each links into the app at `/?r=<id>`. Their
coins are drawn at build time as small images beside each page
(`rulers/<id>/coin*.svg`). Like the reading pages they carry no script and the
app's own policy.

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
  search engines not to index it. On Cloudflare the rules in `_headers` apply to
  it as well, by the address asked for: a missing file under `/assets/` is sent
  with that folder's year-long `Cache-Control` (seen in wrangler's local server).
  Hashed names never come back once gone, so this only matters if an older
  release is put back up.
- `sitemap.xml`, which lists the globe, the contents page, every reading page,
  the rulers' list and every ruler's page. Moved addresses are left out.

Serve all of these `no-cache` like `index.html`: they link the hashed
stylesheet of the build they came with.

The generator checks its input before it writes anything. Every event id and
both sides of every moved address must be lower-case letters and digits joined
by single hyphens, since they become folder names and link targets; the output
folder (`node scripts/build-pages.mjs <folder>`, `dist` by default) must be
inside the project, because its `events/` folder is replaced. A reading page
printed from the browser comes out as dark text on white, with margins of
its own (18 mm), so a print made with no margins still keeps off the edge.

---

## What is not in the production build

- The control-audit table (`?dev=audit`) and the stories' workbenches
  (`?dev=kit`, `?dev=stage`, `?dev=style`, `?dev=rulers`, `?dev=player`). They are
  behind `import.meta.env.DEV`, so they are dead code at build time and never
  bundled; `check-dist.mjs` refuses a build carrying the test hooks `__globe`,
  `__story` or `__stage`.
- Source maps. Vite does not emit them by default and they are not enabled.
- Any secret, key or credential. There are none; nothing to leak.

## Pre-flight

- `npm test`: every suite green
- `npm run typecheck`: clean
- `npm run build` ends by counting the reading pages it wrote, one per event,
  and naming the contents page, `404.html`, the sitemap and the site address
- Ask the host for an address that does not exist: it should answer 404 with
  the "Nothing at this address" page
- Open the build with `npm run preview` and check the globe draws. Without
  WebGL2 the app falls back to the old flat map, which is worth seeing once too
  (Chrome: `--disable-webgl`).
