# Link Unveil

[![Build](https://github.com/agungdh/link-unveil/actions/workflows/build.yml/badge.svg)](https://github.com/agungdh/link-unveil/actions/workflows/build.yml)

Firefox extension that bypasses link-shortener interstitials — including the
"disable your adblocker to continue" popups — and reveals the real destination.

## Features

- Detects known shortener hosts (linkvertise, ouo.io, shrinkme, gplinks, …).
- Removes full-screen anti-adblock overlays and restores page scrolling.
- Auto-clicks `Continue` / `Skip` / `Lanjut` / `Lewati` buttons.
- Extracts the real destination from `meta refresh`, redirect query params,
  continue links, and inline scripts.
- Popup to toggle behaviour and open the detected destination manually.

## Development

Requires Node.js 24+ and Firefox 142+ (`strict_min_version` in the manifest,
needed for `data_collection_permissions`).

```bash
npm install
npm run build      # bundle into dist/
npm run watch      # rebuild on change
npm run typecheck  # tsc --noEmit
npm start          # build + launch Firefox with web-ext
```

Load manually: open `about:debugging#/runtime/this-firefox` →
**Load Temporary Add-on…** → pick `dist/manifest.json`.

Package for signing:

```bash
npm run package    # writes a zip to web-ext-artifacts/
```

## Project layout

```
manifest.json              MV3 manifest (copied to dist/)
icons/icon.svg             Extension icon
src/
  background.ts            Installed defaults + redirect resolution
  content/
    index.ts               Entry point, settings wiring, messaging
    anti-adblock.ts        Overlay removal + scroll unlock
    bypass.ts              Destination extraction + continue clicking
    shorteners.ts          Shortener/ad host lists
    utils.ts               Small DOM helpers
  lib/settings.ts          browser.storage wrapper
  popup/                   Toolbar popup UI
scripts/build.mjs          esbuild bundler + static file copy
```

## Adding a shortener

Add its domain to `SHORTENER_HOSTS` in `src/content/shorteners.ts`. Subdomains
are matched automatically. If the site needs bespoke handling, add an adapter in
`src/content/bypass.ts` (e.g. a site-specific selector for its continue button).

## Notes & limitations

- Content scripts run in an isolated world, so page-level hooks such as
  overriding `window.open` are not patched. Add a `world: "MAIN"` script via
  `browser.scripting` if a site needs that.
- Destination extraction is heuristic. `autoRedirect` is off by default so a
  wrong guess never navigates the tab unexpectedly; use **Unveil** / **Open** in
  the popup instead.
- Only active on shortener hosts, so the overlay removal cannot break unrelated
  sites.
