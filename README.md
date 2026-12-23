# Little Garden 🌱

Little Garden is a small, personal cozy-garden game, built as a mobile-first installable PWA.

## Current prototype

- 2D isometric Canvas garden with touch pan and zoom.
- Soil preparation, selectable flower seeds, planting, watering, timed growth and harvesting.
- Six flower species with five growth stages.
- Yaprak currency, seed shop and first-discovery flower collection.
- Sunny, cloudy, rainy and foggy daily weather with day/night ambience.
- Roaming cream-white cat, first-run naming and direct pet interaction.
- Basic decoration shop, placement and removal.
- IndexedDB save with localStorage migration and JSON backup/restore.
- PWA manifest and service-worker offline app shell.
- Platform-aware installation entry point: native browser prompt where available, Safari Add to Home Screen guidance on iOS.

**Visual status:** the active gameplay build intentionally uses procedural Canvas drawings and emoji props. All runtime sprite loading has been removed for the gameplay-first phase. The hand-painted art pack is postponed until gameplay, progression, persistence and the personal gift experience are complete. The original art source bundle is retained for that later phase and excluded from deployments. The private letter text must be supplied/configured locally and must not be committed to this public repository.

## Development

The project intentionally uses vanilla HTML, CSS and JavaScript with Canvas 2D to keep the first release lightweight.

- index.html: app shell and modal markup.
- styles.css: responsive mobile-first interface.
- app.js: world, interactions, simulation and persistence.
- sw.js: offline app-shell caching.
- manifest.webmanifest: PWA metadata.
- scripts/build_pwa_icons.py: generates install-ready PNG icons from the SVG masters during CI/deployment (CairoSVG is build-only).
- ROADMAP.md: priorities, milestones and release gates.
- GAME_DESIGN.md: game content and player experience.
- TECHNICAL_DESIGN.md: architecture and persistence.
- docs/ART_BIBLE.md: visual direction and asset rules.
- docs/ASSET_IMPORT_GUIDE.md: Turkish guide for importing Google Flow sheets, crop rectangles, anchors and runtime manifest entries.

## Local preview

Serve the repository through a local HTTP server or open the GitHub Pages deployment. Service workers and install behavior require HTTPS or localhost. On Android Chromium, use the in-app install entry when the browser offers it. On iPhone/iPad, open the page in Safari, tap Share, then Add to Home Screen. When already installed, the install entry is hidden.

## GitHub Pages

In repository Settings → Pages → Build and deployment, select **GitHub Actions**. The workflow publishes the main branch.

Published URL: https://deniz0706.github.io/little-garden/

## Release gates

A green static CI check does not replace testing on the target phone/tablet. Before release, verify touch interactions, save migration, backup round-trip, offline launch, installed-PWA updates and final art quality.
