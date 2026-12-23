# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project purpose

A local dev tool for designing CSS themes for [Partyboi](https://www.github.com/jumalauta/partyboi) info screens. The React app (`src/`) is scaffolding — the *actual artifact* the user ships is in `theme/`. Edits to `src/` should be rare; most work is debugging or extending how the studio renders `theme/` content.

## Commands

- `npm start` — Vite dev server on http://localhost:5173 with HMR for `theme/`.
- `npm run build` — Produces `screen.zip` at the repo root by zipping `theme/[!._]*` (excludes dotfiles and AppleDouble `._*` files). This is the deliverable uploaded to a Partyboi admin's Assets view. There is no JS bundle build — `src/` is dev-only.
- `npm test` / `npm run test:watch` — Vitest. Covers the stylelint config, the CSS lint module, the `injectIntoBody` helper, URL routing in `templateRouting.ts`, the `screenMock` cross-fade state machine, and the `npm run build` zip output.
- `npm run update-templates` / `npm run update-templates:local` — Refresh `src/templates.json` from `sandbox.partyboi.app` or `localhost:8123` (`/screen/examples`). Run this when slide markup in Partyboi changes; otherwise the preview drifts from production.

ESLint and Stylelint are configured but not wired into npm scripts — run `npx eslint src/` / `npx stylelint "theme/**/*.css"` directly. The CSS lint plugin runs continuously inside the dev server (see [CSS linter](#css-linter)).

## Architecture

### How the preview emulates Partyboi

Partyboi serves the info-screen runtime from `/assets/screen/*`. The studio fakes that origin with two Vite aliases in [vite.config.ts](vite.config.ts):

- `/assets/screen/screen.js` → [src/screenMock.ts](src/screenMock.ts) — a minimal reimplementation of Partyboi's slide-rotation script (cross-fades between `#screen1` and `#screen2` on `postMessage`). If Partyboi's real `screen.js` behavior changes, update this mock.
- `/assets/screen/*` (anything else) → `theme/*` — so `screen.css`, `theme.json`, fonts, and images resolve to the user's working theme.

### Render pipeline

1. [src/templates.json](src/templates.json) holds HTML snapshots fetched from a real Partyboi instance (one per slide type, plus internal `_`-prefixed entries that `TemplateSelector` hides).
2. [src/InfoScreen.tsx](src/InfoScreen.tsx) fetches `/assets/screen/theme.json` (→ `theme/theme.json`), then renders the **first** template (`templates[0]`) into an `<iframe srcDoc>`. That first template is the wrapper page with `<link rel="stylesheet">` and `<script src>` pointing at `/assets/screen/...`, plus the two `#screen1`/`#screen2` divs the mock toggles.
3. Slide changes flow as `iframe.contentWindow.postMessage(content)` → [screenMock.ts](src/screenMock.ts) writes the new HTML into the inactive screen div and swaps `.shown`/`.hiding` classes. The CSS transitions in `theme/screen.css` (`main { opacity; transform; transition }`) drive the visible animation.
4. `theme.json.injectBody` is spliced in right after `<body>` via regex in [InfoScreen.tsx](src/InfoScreen.tsx) before the iframe receives the doc.
5. The iframe is rendered at the configured `theme.json` `width`/`height` and then CSS-scaled to fit the container — so authors design at the projector's native resolution regardless of the preview pane size.

### HMR is custom

Vite doesn't watch `theme/` by default. The inline `watch-extra-dirs` plugin in [vite.config.ts](vite.config.ts) adds it and triggers a `full-reload` on `.css` or `theme.json` changes. **Asset changes (fonts, images) do not auto-reload** — the user has to refresh manually. Worth mentioning if they report stale assets.

### CSS linter

Stylelint runs on every `.css` file in `theme/` at dev-server start and on each change. The inline `theme-css-lint` plugin in [vite.config.ts](vite.config.ts) broadcasts results over Vite's HMR WebSocket as a `css-lint:result` custom event; [src/CssLintOverlay.tsx](src/CssLintOverlay.tsx) subscribes via `import.meta.hot.on` and renders a fullscreen blocking overlay listing every error. The overlay disappears only when the lint state is empty — the author cannot dismiss it manually.

Config lives in [stylelint.config.js](stylelint.config.js) and is intentionally narrow: spec validity (`property-no-unknown`, `unit-no-unknown`, `declaration-property-value-no-unknown`, `at-rule-no-unknown`, `function-no-unknown`) plus modern-syntax enforcement (no vendor prefixes, modern `rgb()`/`hsl()` notation, percentage alpha, angle hues, context-range media queries). Stylistic and naming opinions from `stylelint-config-standard` are turned off — class names come from Partyboi templates (`.TextSlide`, `.QrCodeSlide`, etc.) and the author dictates formatting. If a new "latest CSS" rule needs enforcement, add it here.

### Slide types the CSS must style

`TextSlide`, `ListSlide`, `ImageSlide`, `QrCodeSlide`, `WifiSlide`, `ScheduleSlide`, `CompoSlide`, `CompoEntrySlide`. Markup for each lives in `src/templates.json` — read it there to see the exact DOM the theme CSS targets.

## Working in `theme/`

- Asset URLs in `screen.css` are relative to `theme/`; they resolve through the `/assets/screen/*` alias at preview time and sit next to the CSS inside `screen.zip` at deploy time. Don't rewrite them to absolute paths.
- `@font-face` `format()` must use the standard tokens (`truetype`, `opentype`, `woff`, `woff2`) — browsers silently skip sources with unknown format hints, which presents as "CSS loads but fonts don't."
- The build glob `[!._]*` intentionally drops macOS `._*` AppleDouble files. Keep that pattern.
