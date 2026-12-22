# Little Garden Development Roadmap

> Product objective: ship a small, polished, personal, installable cozy-garden game by the New Year. The first release is intentionally one compact, complete garden rather than a large unfinished world.

## 1. Product principles and non-negotiable constraints

- **Game, not website:** full-screen, mobile-first, portrait-oriented app experience. PWA is the delivery technology, not the visual identity.
- **Visual quality is a release gate:** the current geometric Canvas drawings are prototype placeholders only. No flat-vector/geometric placeholder scene may ship as final art.
- **One coherent art direction:** 2D isometric, painterly, natural spring palette, soft upper-left lighting, organic silhouettes and consistent scale.
- **Small but complete:** one medium Home Garden, six flower species, one cat, a meaningful care/collection/decor loop and a personal letter.
- **Gentle play:** no plant death, hunger, illness, punitive streaks, forced daily chores or grind.
- **Local-first:** no account or backend for the first release. User progress stays on device.
- **Privacy:** never commit personal letter text, names, secrets or private content into the public repository. The letter body is supplied by the owner and injected locally/configured privately.
- **Scope discipline:** new features are not added until P0 art, core loop, save reliability and mobile acceptance are complete.

## 2. Current implementation snapshot (Dec 22)

Implemented in the current prototype and merged to main:
- IndexedDB persistence with legacy localStorage migration and serialized save writes.
- JSON save export/import with validation and overwrite confirmation.
- Six selectable flower species, seed stock, Yaprak seed shop, timed growth and harvesting.
- Four daily weather states, day/night ambience and once-per-day rain watering.
- First-discovery flower collection and one-time reward.
- Basic decoration inventory/shop, placement/removal and save/backup persistence.
- Roaming cat naming, direct pet interaction and persistent affection count.
- Irregular sprite-atlas crops with per-object logical sizes/anchors, shared image loading and deduplicated offline precaching.
- Automated regression tests for growth/watering, camera projection, decoration placement, backup cat state, reduced-motion refresh and atlas rendering.

Still not release-approved: hand-painted art integration (a 98-sprite review candidate has been extracted and inventoried in `docs/ASSET_PACK_QA.md`, but the runtime manifest remains intentionally empty), visual validation of the sprite renderer and depth overlap, private letter text/reveal, background music, offline/update acceptance and real-device QA. Current emoji/geometric decoration and scene rendering are temporary placeholders, not final art. Optional sound effects and reduced-motion controls are implemented.

## 3. Workstreams and priority

### P0-A: Visual production and renderer integration
1. [x] Lock the Art Bible and asset naming/anchor conventions.
2. [x] Add manifest-driven sprite loading, frame metadata, ground anchors and offline precaching; wire all ground, environment, decoration, flower and cat render slots.
3. [x] Support irregular atlas rectangles, shared source-image loading and deduplicated offline precaching while preserving uniform animation grids.
4. [x] Add regression tests for growth/watering, camera projection, decoration placement, backup cat state, reduced-motion refresh and atlas rendering.
5. [~] First 98-sprite review pack extracted and inventoried; add approved PNG binaries to the repository, then map them to runtime IDs and verify anchors (`docs/ASSET_PACK_QA.md`).
6. Produce/approve a consistent environment pack: ground, path, cottage, pond, trees, flower beds, mailbox and core props.
7. Produce/approve the cream-white cat with consistent idle, walk, sit, sleep and reaction states.
8. Verify six flower species with five ordered growth stages each.
9. Create a contact sheet and inspect assets at actual phone scale.
10. Integrate modular transparent assets into Canvas; preserve independent hit targets and draw order.
11. Remove all temporary geometric drawings from the release scene.
**Acceptance:** the complete scene reads as one coherent hand-painted isometric game at phone and tablet sizes. No mismatched assets, placeholder geometry, opaque cutout backgrounds or visible halos.

### P0-B: Garden gameplay
1. Establish a clear tool/action flow: prepare soil, plant, water, wait, harvest.
2. Implement six flower types and five stages: seed, sprout, young, bud, bloom.
3. Growth uses elapsed timestamps, so it progresses while the PWA is closed.
4. Watering gives a modest growth bonus (target 10–15%); rain may water exposed beds.
5. Neglect may cause mild droop only. Plants never die and recover when cared for.
6. Harvest rewards Yaprak and records discoveries in the collection.
7. Add a seed inventory and a restrained shop/decoration loop.
8. Add place/move/rotate (if supported by fixed isometric camera, otherwise place/move only) and remove decorations.
**Acceptance:** every action works by touch, has clear feedback, persists after reload and cannot duplicate rewards through repeated taps/reloads.

### P0-C: Cat and ambient life
1. First-run naming prompt; the girlfriend chooses the cat's name.
2. Cat is an autonomous world character, not an avatar or static decoration.
3. Idle/breathing, roaming, sitting, sleeping, tail motion and tap reaction.
4. Cat can approach a tapped location, investigate butterflies and interact with selected toys/bed/bowl.
5. Cat may prefer sunny places and the cottage/veranda.
6. Persist location/behavior safely; restore to a valid garden position after reload.
7. No hunger, illness, death or punishment for not attending to the cat.
**Acceptance:** cat remains visually consistent across states, never blocks core controls and behaves calmly rather than constantly wandering.

### P0-D: World, time and weather
1. One medium Home Garden: cottage/veranda at center, pond to west, flower beds east, entrance/path south, future meadow gate north.
2. Fixed isometric camera, pan and zoom; no camera rotation in MVP.
3. Spring is the starting season.
4. Weather is selected randomly from sunny, cloudy, rainy and foggy; avoid rapid changes and persist the day's selection.
5. Day/night follows the device's real local time. Periods: morning 06:00–11:59, afternoon 12:00–16:59, evening 17:00–20:59, night 21:00–05:59.
6. Time-of-day changes lighting/ambience, not the garden's simulation speed.
7. Future areas are visible as discoverable/unlockable boundaries, not empty buttons.
**Acceptance:** clock/weather survive app suspension and return without requiring a background process.

### P0-E: Collection, economy and progression
1. One currency: Yaprak.
2. Earn through first-time flower discoveries, harvesting, gentle achievements and cat/world discoveries.
3. Spend on seeds, pots, benches, lamps, garden decoration and cat toys/bed.
4. Do not sell progression unlocks for currency. New areas unlock through collection/discovery milestones.
5. No daily login streaks, energy timers, paid currency or grind loops in MVP.
6. Collection book records species/discoveries and can be revisited.
**Acceptance:** reward sources and costs are visible, balanced for a short cozy experience and saved atomically with the action that earns/spends them.

### P0-F: Letter and personal touch
1. Mailbox near the cottage is the discovery point.
2. Opening it triggers a small paper/letter reveal.
3. The letter is a private, authored message, not a generic memory archive.
4. Do not fabricate the message. Use a clearly marked local configuration/content slot until the owner supplies the final text.
5. Allow rereading after first discovery.
**Acceptance:** letter opens reliably on touch, text is legible, private content is absent from public source/history and modal can be closed accessibly.

### P0-G: PWA, persistence and offline
1. Keep the current lightweight HTML/CSS/JavaScript + Canvas 2D stack; no framework migration during the deadline.
2. Migrate localStorage prototype state to IndexedDB with a versioned schema and migration path.
3. Save on meaningful state changes and recover safely after interruption.
4. JSON export/import backup with schema validation and confirmation before overwrite.
5. [x] Generate 192px/512px regular and maskable PNG icons from the SVG masters during CI and Pages deployment; manifest and offline cache include them.
6. [x] Add platform-aware install entry: native prompt where supported and Safari Add to Home Screen instructions on iOS.
7. Service worker precaches the complete app shell and all required local assets.
8. Verify update strategy so stale caches do not strand users on old builds.
9. No server/account requirement; no external asset dependency after first load.
**Acceptance:** after one successful online load/install, the app launches offline, keeps progress after reload/update and can export/import a backup.

### P1: Polish and release readiness
- [x] Optional sound-effects toggle, off by default; short local Web Audio cues only after user gesture.
- Background music toggle/track remains open; no music file is integrated yet.
- Reduced-motion option and readable contrast.
- Touch targets, safe-area insets, portrait/landscape fallback behavior.
- Performance check on mid-range mobile hardware and tablet.
- Clean-install and update-install acceptance tests.
- Release notes, version number and stable tag.

## 4. Critical path and schedule

The schedule is a target, not permission to ship unfinished work.

| Target window | Milestone | Exit condition |
|---|---|---|
| Dec 22–23 | Product/design docs + art pipeline | decisions documented; asset naming, anchors and first visual test approved |
| Dec 23–24 | Environment + cat art pack | coherent scene kit and cat states ready for integration |
| Dec 24–25 | Renderer integration + flower art | no geometric placeholder scene; six species/stages render correctly |
| Dec 25–26 | Core loop + collection/economy | plant, water, growth, harvest, reward and decorate loop works |
| Dec 26–27 | Time/weather/cat/letter | world ambience and character interactions work; private letter slot ready |
| Dec 27–28 | IndexedDB + PWA/offline | migration, backup, install and offline tests pass |
| Dec 28–29 | Device QA + release candidate | P0 bugs closed; visual and usability acceptance passed |

If a milestone slips, cut optional polish before reducing art quality, save reliability or core-loop correctness.

## 5. Definition of done

A task is complete only when:
- its acceptance criteria are met;
- it is tested on a touch viewport/device when relevant;
- persistence/reload behavior is checked when state changes;
- the issue is updated with evidence and known limitations;
- the PR is reviewed and CI passes.

A merged PR is not proof that the feature works on a real device. Keep implementation status, test status and visual approval separate.

## 6. Explicitly out of scope for first release

- Multiple large regions or an endless map.
- 3D graphics, multiplayer, accounts, cloud sync or server economy.
- Real-money purchases, ads, competitive leaderboards or daily streak pressure.
- Cat hunger/illness/death or plant death.
- A full narrative quest system.
- Complex camera rotation, pathfinding simulation or physics.
- Unapproved personal content in public source.

## 7. Related specifications

- [Game Design](GAME_DESIGN.md): player experience, world layout, mechanics and content.
- [Technical Design](TECHNICAL_DESIGN.md): renderer, data model, persistence and PWA architecture.
- [Art Bible](docs/ART_BIBLE.md): visual rules and asset acceptance.
