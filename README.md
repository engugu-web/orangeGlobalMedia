# Orange Global Media

Vue 3 and Vite website for Orange Global Media.

## Development

Use Node.js 24, then install the exact dependencies recorded in `package-lock.json`:

```sh
npm ci
npm run dev
```

## Git submission rules

`.gitignore` excludes `node_modules/`, package-manager caches, local build caches,
logs, `tmp/`, `.vercel/`, coverage, and local environment files. These files are
not committed and will not appear in a fresh clone. Run `npm ci` after cloning
to recreate dependencies locally; keep `package.json` and `package-lock.json`
in Git. Vercel also installs dependencies with `npm ci` during deployment.

Ignore rules do not remove files that Git already tracks. Before committing,
check `git status --short`; use `git rm --cached` for any previously tracked
local-only file that must leave the repository while remaining on disk.

The existing `docs/` production output remains tracked by this project's current
release workflow.

## Production build

```sh
npm run build
```

The production files are generated in `docs/`.

## Services page

`src/components/services/` implements the seven service sections, poster carousel,
and fullscreen contact panel from Figma frame `337:2`. Optimized images are in
`src/assets/services/`; the original delivery files are kept separately.
Asset inventory and verification records are in `design/services-*.json`.

With the dev server running, run `node scripts/verify-services.mjs` to check
responsive layouts, assets, navigation, carousel controls, and contact behavior.
The check uses Playwright with Chrome; set `PLAYWRIGHT_MODULE_PATH` if Playwright
is installed outside the project, and `SERVICES_BASE_URL` to check another local server.

## Vercel deployment

Connect the existing Vercel project `express-glacier-fotrgir` to the GitHub
repository `engugu-web/orangeGlobalMedia`, using `main` as the production branch.
Subsequent pushes to `main` trigger production deployments.

Production website: https://express-glacier-fotrgir.vercel.app/

`vercel.json` configures Vite, `npm ci`, `npm run build`, the `docs/` output
directory, and the SPA fallback used by routes such as `/services`.

Figma measurements and verification records are stored in `design/`.

## Independent carousel image repository

Homepage carousel images are managed in [orangeGlobalMedia-images](https://github.com/engugu-web/orangeGlobalMedia-images),
with a local checkout at `D:\orangeGlobalMedia-images`. Edit only its `images/`
folder and push `main`. Its Pages workflow creates a filename-sorted manifest
and immutable image URLs. Once that workflow succeeds, refresh the website to
load the new images; no website-code commit or Vercel rebuild is needed.

Vercel proxies `/carousel/*` to that repository's Pages publication. Vite dev
and preview use the same proxy. The current 14 published images are bundled in
`src/assets/carousel/` and listed in `src/data/carouselSnapshot.json`, so the first
render does not depend on the image host. The retired Figma carousel images have
been deleted. A matching remote manifest keeps the bundled URLs and animation
position; a newer valid set is preloaded before use and remembered across route
changes and refreshes. Failed requests keep the current set, without switching
to legacy artwork. Twelve fixed frames and the two-second interval are unchanged.

Run `npm run carousel:sync` before building when updating the bundled snapshot.
It downloads the current published manifest and verifies each image's SHA-256.
The online editor continues to update the remote set without a website rebuild;
the bundled first-visit snapshot changes only with a new website deployment.

## Hidden carousel settings

Click the website logo five times within three seconds to open `/admin/carousel`.
A normal click still returns home. The route is not in the navigation and sends
`noindex`; a server-side password is required to read or change the image list.

After login, replace, add, remove or reorder the images. Changes remain a draft
until **发布到首页** is clicked. The editor accepts 1–48 images, optimizes large
uploads in the browser, and uploads one image at a time (3 MiB maximum after
optimization). Publishing creates one atomic commit in the image repository,
then waits for its Pages workflow. Refresh the homepage after publication.
The website's twelve frames, crop and timing are unchanged.

The Vercel function is `api/carousel-admin.js`; its shared implementation lives
in `server/carouselAdmin.js`. Configure these **server-only** environment variables
in Vercel, then deploy again:

- `CAROUSEL_ADMIN_PASSWORD`: a unique password of at least 16 characters.
- `CAROUSEL_GITHUB_TOKEN`: preferably a fine-grained GitHub token restricted to
  `engugu-web/orangeGlobalMedia-images`, with **Contents: read/write** and
  **Actions: read**. Keep it current before its expiration date.

For local development, copy `.env.example` to the ignored `.env.local`, fill in
the values and restart Vite. Vite dev and preview expose the same API. Never use
`VITE_` prefixes for these secrets, put them in browser storage or commit them.
Changing either secret invalidates existing eight-hour login sessions. Cookies
are HttpOnly and SameSite=Strict (and Secure in production); writes require a
matching Origin. Invalid-password throttling is per running server instance.

The editor checks the repository revision before publishing and uses a
non-forced branch update, so concurrent edits require reloading. A failed Pages
publication can be retried explicitly from the editor. Previously published
images remain available through Git history.

Run `node scripts/verify-carousel-admin.mjs` for authentication, uploads,
concurrency and publish-state checks with mocked storage (no remote writes), and
`node scripts/verify-carousel.mjs` for the existing homepage image loader.
With Vite running, `node scripts/verify-carousel-rendering.mjs` checks initial
rendering, refreshes, route changes, failed downloads, background updates and
the footer navigation in Chrome.
