# Little Garden Technical Design

## Maturity branch

The v44 shell loads local scripts in dependency order before app.js. GardenEconomy validates purchases synchronously and calculates income. GardenLetters contains the only message bodies. CatBehavior chooses timed pauses and preferences. CatMotion handles travel and transient pose state. GardenRender draws the procedural rig. GardenAtlas supplies optional frames and GardenFeedback draws up to six short-lived cues. See [animation and atlas contracts](docs/CAT_ANIMATION_SPEC.md). App owns listeners, storage, world rules, render queue and commit boundaries. A failed read transaction after opening IndexedDB inhibits automatic writes until retry or confirmed restore. Version 2 saves and the v1/v2 importer remain in use.

## Integration changes in PR #208

These branch details supersede earlier baseline descriptions where they differ.

- Use logical cells for placement, navigation and depth. Project ground contact through the live camera, then draw local geometry. Pick through the inverse transform. Water spans x=2…5 and y=6…8 with a walkable deck at x=4. Keep rear and front rails separate so a crossing actor remains visible between them. Check approaching and departing actors at both ends.
- `garden-render.js` consumes heading, stride, pose and time. Eight projected headings drive the procedural cat. Reduced motion suppresses gait and blinking. `garden-life.js` derives profiles, neighboring pairs, visitor targets and projects from world data. Neither module owns storage.
- `garden-design.js` records one before/after edit in memory. Undo requires matching plots, placed objects and decor stock, plus legal restoration around the cat. It never rewinds leaves, rewards or elapsed growth. A reload discards editor state.
- Keep IndexedDB and JSON at v2. Continue reading legacy backups. Preserve plot keys and growth timestamps. A displaced object on protected terrain returns to inventory. Lamp `lit` and pot `bloom` are optional and type-specific. The book accepts `lantern-rest` without a reward. Older clients may omit these additions on re-export. Keep a pre-update export for rollback.
- Queue detached snapshots with ordered timestamps. Serialize restore and inhibit interaction during replacement. On failed replacement retain the previous garden. Suppress automatic writes over unreadable or future data. Neither mailbox text belongs in a snapshot.
- The v35 worker precaches all three modules with the shell. Failed installation leaves the previous worker available. Activation removes only old versioned garden caches. The player can refresh into a new shell. Bump the cache name when changing shell files.

## 1. Current stack and constraints

- HTML, CSS and vanilla JavaScript.
- Canvas 2D for the isometric world and game-object rendering.
- PWA manifest + service worker; GitHub Pages hosting.
- IndexedDB is the primary persistent store (`little-garden`, version 2); the legacy `little-garden-save-v1` localStorage record is migrated on first load and retained as a fallback.
- No framework/engine migration during the personal gift development scope.
- No backend, login or remote database in current gift scope.
- All required runtime assets must be local and precached for offline use.

## 2. Runtime architecture

The current gift scope intentionally keeps these responsibilities in a small set of files rather than introducing a framework:
- App/bootstrap: DOM setup, lifecycle, error boundary/fallback.
- Renderer: camera transform, tile/world draw order, sprite draw helpers.
- World: map bounds, terrain, paths, collision/interaction regions.
- Entities: cat, plants, decorations, mailbox and ambient effects.
- Simulation: clock, weather, growth calculations and cat behavior.
- Input: pointer/touch, drag camera, pinch/wheel zoom, tap hit testing.
- UI: tool selection, modals, toast/status and collection.
- Persistence: versioned IndexedDB database, legacy localStorage migration/fallback, serialized save queue and validated JSON export/import.
- PWA: manifest, service worker and cache versioning.

Keep simulation state separate from drawing. Rendering must not mutate game state. Time-derived properties should be calculated from stored timestamps, not incremented by frame count.

## 3. Isometric world and camera

- Fixed isometric projection with approximately 2:1 ground diamonds.
- Initial logical tile target: 64x32 world units; tune after art import.
- World coordinates are independent from screen pixels.
- Camera supports one-finger pan, two-finger pinch zoom anchored beneath the gesture midpoint, mouse-wheel zoom and a reset/home action. Pinch zoom is clamped to 0.65–1.5x and should not jump the scene beneath the fingers.
- Camera rotation remains out of scope, but the approved visual direction is now whole-world **2.5D / pseudo-3D** (Issue #187). This is achieved with Canvas 2D layers, geometry, directional views, shading and occlusion, not a real 3D engine.
- The shared render-item contract is implemented in the renderer: `anchor: {x, y}` is the logical ground-contact coordinate; `depth = x + y` is the isometric back-to-front key; `secondary = x - y` is the projected-horizontal tie-break; `layer`, explicit `order` and insertion `sequence` make equal-position ordering deterministic. Optional `renderShadow` draws a ground shadow immediately before its entity. Visual bounds and logical interaction bounds remain separate.
- Base terrain/ground is a dedicated background pass. World entities currently use the shared queue; foreground occlusion layers are available for later split-object rendering. A single anchor cannot solve tall-object self-occlusion, so trees/structures may later require rear/body/front draw parts or masks.
- The entire visible world participates in one coherent 2.5D contract: terrain, paths, pond/water, soil/beds, flowers/plants, trees, cottage/structures, fences/props, decorations, mailbox, cat, ambient creatures and effects.
- Every renderable entity exposes logical world position, ground-contact anchor, visual bounds, depth key, optional contact shadow and explicit occlusion behavior. Keep logical collision/hit bounds separate from visual bounds.
- Draw world props through a stable back-to-front queue keyed by world-space ground anchor (x + y), with secondary projected screen X (`x - y`) and explicit deterministic tie-breakers. Sprite top/height never determines ground depth. Use explicit rear/body/front layers or occlusion masks for tall objects where one anchor is insufficient.
- Terrain base, ground details, water edges, paths and soil may use dedicated passes, but all passes must obey a documented compositing order and common camera/light convention. Moving entities must be able to pass both behind and in front of world objects according to their actual ground position.
- Visual depth must never change occupancy, walkability, plantable cells, pathfinding, simulation coordinates, save data or interaction rules. Use procedural/test geometry to validate the architecture before final art production.
- Interactive hit testing uses world coordinates and explicit object bounds, not only the visual sprite rectangle.
- Essential touch targets should be larger than the visible detail where appropriate.
- Avoid excessive canvas redraw work; use requestAnimationFrame for visual updates and separate slower state/save cadence.

## 4. Asset pipeline

Asset requirements:

All final assets must be authored against the whole-world 2.5D contract in Issue #187: shared perspective, logical scale, light direction, ground-contact anchors, optional contact-shadow rules and explicit front/rear occlusion layers. A sprite that looks volumetric but has an incompatible anchor or camera angle is not acceptable. This is a final-art constraint; it does not authorize early asset production.
- Transparent PNG or WebP, local files, 2x/3x source art with an explicitly documented in-game display size.
- Keep interactive objects modular. Do not flatten the entire garden into one background.
- Sprite sheets may use either a uniform frame grid (best for animation) or explicit atlas rectangles (best for category sheets with differently sized objects). Multiple manifest entries may point to the same atlas file, each with its own crop rectangle, logical display size and ground anchor. The runtime loads each shared image once and the service worker precaches each source once.
- Every record has a stable ID, local path, source frame dimensions/count, logical display size and a ground-contact anchor measured from the top-left of one frame.
- Use a contact sheet and inspect assets at actual phone/tablet scale before integration.
- Avoid baked dynamic shadows; static contact shading is acceptable.
- Keep source/master art separate from optimized runtime exports where possible.
- The runtime manifest is `assets/asset-manifest.json` (schemaVersion 1). An empty `assets` array is valid until real art is ready. Missing optional sprites fall back to procedural prototype drawings and must never block startup. The CI validator checks safe paths, unique IDs, frame grids, logical sizes, anchors, actual PNG/WebP dimensions and PNG transparency support before PR validation and Pages deployment.
- Sprite IDs currently wired as optional render slots: `ground_grass`, `ground_edge`, `ground_path`, `ground_soil`, `ground_planted`, `cottage`, `pond`, `tree_oak`, `tree_blossom`, `tree_willow`, `mailbox`, `decor_pot`, `decor_bench`, `decor_lantern`, `decor_stepping_stone`, `cat_idle`, `cat_walk`, `cat_sit`, `cat_sleep`, and `flower_<species>_stage_<0-4>`. Species slugs: tulip, daisy, lavender, rose, peony, hydrangea.
- Sprite-sheet frames are read left-to-right, then top-to-bottom. `fps: 0` or omitted means static.

Manifest example:
```json
{
  "schemaVersion": 1,
  "assets": [{
    "id": "cat_walk",
    "src": "assets/cat/cat_walk.webp",
    "frame": { "width": 192, "height": 160, "count": 4 },
    "size": [96, 80],
    "anchor": [48, 68],
    "fps": 6
  }]
}
```
Here, source frames are 2x the logical display size. The anchor is the cat's ground-contact point, not the visual center. Only same-origin files under `assets/` are allowed; the service worker precaches every manifest entry during installation.
For an irregular category sheet, an asset may instead define an explicit crop rectangle:
```json
{
  "schemaVersion": 1,
  "assets": [
    {
      "id": "tree_blossom",
      "src": "assets/environment/nature-sheet.png",
      "frame": { "x": 32, "y": 24, "width": 420, "height": 510, "count": 1 },
      "size": [210, 255],
      "anchor": [105, 246]
    },
    {
      "id": "tree_willow",
      "src": "assets/environment/nature-sheet.png",
      "frame": { "x": 480, "y": 18, "width": 390, "height": 540, "count": 1 },
      "size": [195, 270],
      "anchor": [98, 260]
    }
  ]
}
```
When either `x` or `y` is present, both must be non-negative integers and `count` must be 1. The rectangle must fit completely inside the source image. Entries may share `src`; each receives its own crop and anchor. Existing grid-based animation records remain unchanged.

## 5. World occupancy and interaction contract

All world systems must use one world-space definition of cell occupancy and validity.

- Cell categories include plantable bed, walkable path, water, structure/reserved area, decoration occupancy and essential interaction hotspot.
- Gardening tools, decoration preview/commit/move, cat destination selection and hit testing must consult shared rules rather than separate ad hoc checks.
- Only designated beds are plantable. The three meadow beds become valid only after the existing six-species discovery condition.
- A decoration preview and its final placement must call the same validation function.
- Placed decorations must not block mailbox, cottage access, paths, plots or essential touch targets.
- Cat destinations must be walkable and must not trap the cat behind decorations.
- Inventory and world occupancy updates must be atomic from the player's perspective; cancel/move/remove cannot duplicate or lose an item.

## 6. Simulation rules

### Plant data
Store species, world position, planted timestamp, watered timestamp and plot state. Current prototype also persists seed inventory, selected seed, discovered species, decoration inventory/placements, cat naming/position/pet count and letter-opened state in a single versioned snapshot. Do not store a frame-by-frame growth counter.

Growth is derived from elapsed time:
- elapsed = max(0, now - plantedAt)
- base duration comes from the species definition
- watering bonus is bounded and applied once according to a documented rule
- stage = deterministic mapping from normalized progress to one of five stages

Rain watering should be represented as a timestamp/event so it cannot repeatedly accelerate growth on every render.

### Clock and weather
- Read device local time on app start/resume and update visible ambience.
- Persist the selected weather and local date key to avoid random flicker on every refresh.
- App suspension is expected. Recalculate on visibilitychange/pageshow.
- Do not claim background timers or guaranteed background execution.

### Cat
Persist position, facing, a minimal behavior state and a small pet-interaction count. The current prototype increments affection on direct cat taps and shows a short heart response. Transient animation frame/time can reset on reload. Validate position against map bounds on load.

## 7. Persistence and data safety

The current implementation uses a single versioned IndexedDB database and one `state` object store containing a complete game snapshot. This is intentionally simple for the current gift scope and avoids introducing a multi-store migration before gift handoff.

- Database name: `little-garden`; IndexedDB database version: 2; object-store name: `state`; snapshot schema version: 2. The upgrade handler creates the `state` object store when absent. Keep database version and snapshot schema version distinct.
- The snapshot contains plots, Yaprak balance, cat state/name/affection, letter-opened state, seed inventory/selection, discovered flowers and decoration inventory/placements.
- When no valid IndexedDB snapshot exists, the app reads the legacy `little-garden-save-v1` localStorage payload. It writes the migrated snapshot to IndexedDB only after a successful read. The legacy record is retained as a fallback and refreshed during subsequent saves.
- Saves are serialized through a promise queue to avoid overlapping writes. IndexedDB errors are logged while the localStorage fallback remains available.
- JSON export waits for queued writes and includes a schema version and timestamp.
- Import validates the schema, plot coordinates, flower IDs/timestamps, inventory bounds, cat coordinates and decoration types, then asks before replacing current progress.
- Never delete the legacy save during migration or silently accept an unsupported backup version.
- Future schema changes must increment the IndexedDB version and include an explicit migration. Do not casually change the current snapshot shape.

## 8. PWA and offline

- Manifest: name, short_name, start_url, scope, standalone display, portrait preference, theme/background colors.
- Provide 192x192 and 512x512 PNG icons; keep SVG as supplementary if desired.
- Service worker precaches index, CSS, JS, manifest, icons and all local art/audio required for first launch.
- Cache version changes when shell/assets change. Activate should clean only this app's obsolete caches.
- Navigation fallback must return the app shell when offline.
- Verify update behavior: user should not remain indefinitely on a mixed old/new asset set.
- No CDN fonts, remote images or runtime network dependency for core play.

## 9. Security and privacy

- Bundled messages are source-visible. Keep actual wording out of logs, fixtures and backups.
- No secrets/API keys in frontend code.
- Do not collect analytics or personal identifiers for current gift scope.
- Imported JSON is untrusted input: validate types, sizes, IDs and allowed values before writing.
- Avoid HTML injection when rendering player-entered cat name or letter content; use textContent or safe text nodes.
- PWA is not a secure vault. Do not promise encryption or device-level secrecy.

## 10. Performance and accessibility

- Target stable interaction on mid-range mobile devices and the user's tablet.
- Keep image dimensions/compression appropriate; lazy-load non-critical assets if needed, but precache essential art.
- Avoid expensive per-frame allocations and full UI rebuilds.
- Support touch and pointer input; no hover-only controls.
- Respect safe-area insets and viewport resizing.
- Provide mute controls, readable text, visible focus and reduced-motion option.
- Do not make important gameplay feedback depend on color alone.

## 11. Testing and gift checks

Automated:
- `node --check app.js` (or each JS module).
- Manifest JSON parse.
- Validate sprite manifest records, local file paths, actual image dimensions, complete frame grids and PNG transparency support.
- Validate save migration, restored plot/cat sanitization, and growth-stage calculations with deterministic timestamps.
- Add browser-level tests for IndexedDB migration, backup round-trip and asset rendering when a browser test harness is introduced.

Manual:
- First launch and cat naming.
- One-finger pan, two-finger pinch zoom, tap and pointer-cancel recovery on phone and tablet.
- Plant, water, close app, wait, reopen, verify growth.
- Harvest once, reload, verify no duplicate reward.
- Place/move/remove decoration and reload.
- Open and reread mailbox; verify bundled source and six-species gate.
- Export/import backup and verify state.
- Install PWA, enable airplane mode, relaunch and play.
- Update from an older cached version without losing progress.
- Test narrow phone viewport, tablet viewport, safe areas and reduced motion.

A green CI run validates only the automated checks it actually runs. It does not replace device acceptance testing.

## 12. First-visit and ambient-event implementation notes

- Keep first-run onboarding state separate from transient UI state so hints do not reappear on every visit. Persist only the minimum completion flags needed.
- Ambient visitors/events must use bounded spawn intervals and deterministic test hooks or injectable clocks/random sources where practical. They must not affect plant growth, currency or progression unless an explicit one-time discovery action is performed.
- Keep ambient entities lightweight and non-interactive by default. Their hit regions must not steal taps from plots, mailbox, tools or placed decorations.
- Any discovery/reward, onboarding or plot-state data added to the save snapshot requires an explicit IndexedDB schema migration and JSON backup/import compatibility tests. Do not change the current snapshot shape casually.
- Preserve all existing valid planted plots and inventory during migration to explicit plantable-cell rules; never silently discard player progress.
- Keep the flower economy closed and testable: all six species must be reachable without a currency soft-lock, grinding or mandatory daily attendance. Do not add bouquet/crafting state by default.
- Decoration placement validation should share one world-space validity function between preview and final placement so the preview cannot approve an invalid committed position.
- Time/season ambience is derived from local time and explicit saved season choice only; do not rely on background timers or silently introduce an automatic season calendar.


## 13. Cross-system quality and failure testing

### Persistence and recovery
- Treat save writes and import replacement as atomic operations from the player's perspective.
- Test abrupt page close, reload during queued writes, overlapping state changes, storage quota/error conditions and unavailable IndexedDB.
- Test migration idempotence and recovery from malformed newest snapshots when an older valid fallback exists.
- Reject unsupported backup versions and invalid values without overwriting the current valid save.
- Run backup round-trip assertions over every persistent field; keep private letter body excluded.
- Any new persistent field requires an explicit IndexedDB version migration and JSON backup/import compatibility coverage.

### Inventory and economy transactions
- Currency changes, inventory counts and world placement/reward claims must commit as one logical operation.
- Rapid repeated activation must not double-charge, duplicate rewards or place multiple copies.
- Cancel/move/remove paths must restore exactly one inventory item and preserve the original object if the operation fails.
- Test empty inventory, insufficient currency, invalid item IDs and boundary values.

### Time-derived simulation
- Inject clock/random sources in automated tests where practical.
- Cover local midnight/date rollover, long absence, clock rollback/forward, timezone changes and invalid timestamps.
- Growth must be deterministic from stored timestamps and bounded against negative/overflow values.
- Daily weather/rain selection must be deduplicated by an explicit date key; resume handlers recalculate state without relying on background timers.
- Time changes must not create repeatable currency rewards or punish absence.

### Interaction and accessibility
- Test world-to-screen hit testing after pan, pinch, zoom, resize and orientation changes.
- Test pointer cancellation and simultaneous touch so a camera gesture cannot accidentally hoe, plant, harvest or activate a world object.
- Verify clear success/failure/locked/insufficient-funds feedback, focus/keyboard access where relevant, readable contrast, reduced motion, safe-area insets and non-hover operation.
- Important state must not be conveyed by color alone.

### Performance and browser/device coverage
- Profile expected and stress-level counts of plants, decorations and ambient entities.
- Check animation-loop/timer/listener cleanup when hidden and resumed; avoid idle work that drains battery.
- Record memory and responsiveness during a long session, not only at startup.
- Verify phone/tablet viewport changes and supported installed-PWA browser behavior.

### Privacy and handoff
- Read only garden-letters.js. Exclude bodies from snapshots, exports, logs and fixtures.
- Render owner-entered text as text, never executable HTML.
- Final handoff verifies clean install, update install, offline cold launch, bundled letters and progress continuity on the target device.
- Do not claim device acceptance from automated browser tests alone.


## 14. 2.5D split-object occlusion (Phase 2 foundation)
- The shared render-item contract supports a small visual depth offset while preserving the exact logical ground anchor. This is rendering-only and must never be written to game state or used by hit testing.
- Tall procedural objects that need to straddle a moving entity are submitted as multiple render parts. Each part keeps the same ground anchor but receives a deterministic depth offset.
- The current prototype splits the cottage and trees into rear and front passes. The rear pass can render behind the cat while the front pass can render over it when the cat occupies the same ground-depth band.
- Split callbacks affect drawing only. Occupancy, collision, planting, pathfinding, interaction bounds and persistence continue to use original world coordinates.
- Tests prove rear/entity/front ordering and unchanged logical anchors. This remains technical procedural geometry, not final art.
