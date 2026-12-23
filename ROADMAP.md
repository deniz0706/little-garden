# Little Garden Development Roadmap

> Product objective: ship a small, personal, installable cozy-garden gift by the New Year. Gameplay, progression, reliability and the personal letter/reveal experience come first. Final artwork is deliberately the last production phase; until then the game uses lightweight procedural Canvas drawings.

## 1. Product principles and non-negotiable constraints

- **Game, not website:** full-screen, mobile-first, portrait-oriented app experience. PWA is the delivery technology, not the visual identity.
- **Visual work is postponed, not cancelled:** keep the current procedural Canvas art intentionally simple while building and validating the complete game. Do not spend time integrating or polishing the art pack until gameplay and the gift experience are complete.
- **One coherent art direction:** 2D isometric, painterly, natural spring palette, soft upper-left lighting, organic silhouettes and consistent scale.
- **Small but complete:** one medium Home Garden, six flower species, one cat, a meaningful care/collection/decor loop and a personal letter.
- **Gentle play:** no plant death, hunger, illness, punitive streaks, forced daily chores or grind.
- **Local-first:** no account or backend for the first release. User progress stays on device.
- **Privacy:** never commit personal letter text, names, secrets or private content into the public repository. The letter body is supplied by the owner and injected locally/configured privately.
- **Scope discipline:** finish and validate gameplay, progression, save reliability, cat/world interactions and the personal gift reveal before starting the final art phase.

## 2. Current implementation snapshot (audited Dec 23)

Implemented in `main`:
- IndexedDB persistence with legacy localStorage migration, serialized writes, validated JSON export/import and restore sanitization.
- Six flower species with five procedural growth stages each; seed inventory/shop, timed growth, watering, harvest rewards and flower-discovery collection.
- Four daily weather states, daily rain watering and local-time status/ambience.
- Decoration inventory/shop, placement/removal and persistence.
- Named roaming cat with procedural idle/sit/sleep drawing; petting feedback, flower visits, rainy-day shelter, sunny resting, purchasable bed/yarn-toy/water-bowl interactions and a butterfly visitor unlocked after three flower discoveries. All remain procedural/icon-based.
- Six unique flower discoveries now open the existing garden gate and reveal three extra planting beds in a small meadow corner; unlock is derived from the existing collection and adds no save field or currency cost.
- Mailbox letter reveal and reread flow, with cat-name personalization.
- Runtime sprite loading and imported artwork are removed from the active gameplay build. The source art bundle is archived for the final visual phase; PWA install icons remain.
- Automated regression tests for gameplay, growth, save sanitization, cat behavior, projection, touch gestures, procedural rendering and PWA validation.

Remaining release gates:
- Complete gameplay acceptance on touch: full garden loop, repeated taps/reloads, decoration move/place/remove and exact reward persistence.
- Complete cat/world interactions that materially improve the gift experience; keep purely cosmetic animation polish for the final art phase.
- Final private letter wording must be supplied/configured locally; do not commit personal text publicly.
- Automated Chromium coverage now verifies the versioned app-shell cache, offline cold launch/reload and JSON backup export/import into a fresh browser profile with exact gameplay-state comparison. Installed-device cache update migration, clean-install/update-install and real-device gameplay acceptance remain release gates.
- Background music is optional and remains out of the critical path.
- Final art quality, composition, animation and asset acceptance are explicitly deferred until all gameplay and gift-reveal milestones are complete.

A merged PR or green CI run is not proof of touch-device acceptance. Keep implementation status, automated-test status and device approval separate. Visual-art acceptance is not a current release gate because final artwork is deferred.

## 3. Workstreams and priority

### P1: Final visual production (last phase, intentionally deferred)
- [ ] Revisit the archived 98-sprite source pack only after gameplay and the gift reveal are complete.
- [ ] Rebuild the art bible and final art scope against the finished gameplay composition.
- [ ] Produce final flower, cat, environment and decoration artwork.
- [ ] Integrate the final assets, anchors and depth sorting in one dedicated visual milestone.
- [ ] Perform phone/tablet scale, alpha-edge, composition and animation acceptance.
**Acceptance:** final art supports the finished game and personal gift experience without changing validated gameplay, save formats or touch behavior.

### P0-B: Garden gameplay
1. [x] Establish the tool/action flow: prepare soil, plant, water, wait and harvest.
2. [x] Six flower types and five mapped growth stages are implemented.
3. [x] Growth uses elapsed timestamps, so it progresses while the PWA is closed.
4. [x] Watering gives a bounded growth bonus; rain waters exposed beds once per day.
5. [x] Plants do not die; no punitive plant-failure state exists. Cosmetic droop/recovery animation is deferred with final art.
6. [x] Harvest rewards Yaprak and records first-time flower discoveries.
7. [x] Seed inventory, seed shop and basic decoration shop are implemented.
8. [x] Placement, removal and moving an already placed decoration are implemented and save the resulting position.
**Acceptance:** every action works by touch, has clear feedback, persists after reload and cannot duplicate rewards through repeated taps/reloads.

### P0-C: Cat and ambient life
1. [x] First-run naming prompt; the player chooses the cat's name.
2. [x] Cat is an autonomous world character, not an avatar or static decoration.
3. [x] Roaming, sit/sleep and tap reactions are implemented with procedural rendering; decorative idle breathing/tail-motion polish is deferred.
4. [x] Cat can approach a tapped location, visit planted flowers, use a placed bed/yarn toy/water bowl and react to a butterfly visitor unlocked by three flower discoveries.
5. [x] On sunny daylight the cat occasionally seeks a warm resting spot beside the cottage; rain shelter remains higher priority.
6. [x] Persist location/behavior safely; restore to a valid garden position after reload.
7. [x] No hunger, illness, death or punishment for not attending to the cat.
**Acceptance:** cat remains visually consistent across states, never blocks core controls and behaves calmly rather than constantly wandering.

### P0-D: World, time and weather
1. [x] One Home Garden with cottage, pond, beds, path and gate is represented with procedural drawings; final artwork/composition is deferred.
2. [x] Fixed isometric camera, one-finger pan and pinch zoom are implemented; pinch/pan behavior was tested on the MatePad.
3. [~] Spring is the art direction; a season-state system is not implemented.
4. [x] Weather is selected once per local day from sunny, cloudy, rainy and foggy.
5. [~] Local time is read for status/ambience; full day/night lighting acceptance remains.
6. [~] Local time labels/ambience exist; complete day/night visual review remains.
7. [x] The gate opens after six unique flower discoveries and reveals three additional planting beds in a small meadow corner.
**Acceptance:** clock/weather survive app suspension and return without requiring a background process.

### P0-E: Collection, economy and progression
1. [x] One currency: Yaprak.
2. [~] First-time flower discoveries and harvests award Yaprak; three collection milestones award one-time Yaprak bonuses of 2/8/16; cat/world rewards remain.
3. [x] Seeds and selected garden decorations, including cat bed, yarn toy and water bowl, are purchasable.
4. [x] A small meadow corner unlocks through six unique flower discoveries; no pay-to-unlock economy is present.
5. [x] No daily login streaks, energy timers, paid currency or grind loops.
6. [~] Flower species discovery is recorded and revisitable; cat/world discoveries and broader progression remain.
**Acceptance:** reward sources and costs are visible, balanced for a short cozy experience and saved atomically with the action that earns/spends them.

### P0-F: Letter and personal touch
1. [x] Mailbox near the cottage is the discovery point.
2. [x] Opening it triggers a letter modal/reveal.
3. [x] The mailbox presents a personal-style letter, not a memory archive.
4. [x] Add a local-only letter editor; owner-authored private wording can be entered on-device and is excluded from public source and JSON backups. Final wording still needs to be entered by the owner.
5. [x] Allow rereading after first discovery.
**Acceptance:** letter opens reliably on touch, text is legible, private content is absent from public source/history and modal can be closed accessibly.

### P0-G: PWA, persistence and offline
1. [x] Keep the lightweight HTML/CSS/JavaScript + Canvas 2D stack.
2. [x] Migrate localStorage prototype state to IndexedDB with a versioned schema and migration path.
3. [x] Save on meaningful state changes and recover safely after interruption.
4. [x] JSON export/import includes schema validation and overwrite confirmation.
5. [x] Generate 192px/512px regular and maskable PNG icons from the SVG masters during CI and Pages deployment; manifest and offline cache include them.
6. [x] Add platform-aware install entry: native prompt where supported and Safari Add to Home Screen instructions on iOS.
7. [x] Service worker precaches the lightweight app shell and PWA install icons; final artwork will return in the deferred visual phase.
8. [~] Versioned cache invalidation is implemented; installed-device update acceptance remains pending.
9. [x] No server/account requirement; the active runtime uses procedural Canvas drawing and only the lightweight app shell/PWA icons are precached.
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

The schedule is a target, not permission to ship unfinished work. The sequence below replaces the earlier art-first schedule.

| Phase | Milestone | Exit condition |
|---|---|---|
| 1 | Core garden loop | Touch-first plant, water, growth, harvest, shop, collection and decoration flows pass end-to-end tests. |
| 2 | Save reliability and offline | Newest-valid-save recovery, backup round-trip, offline cold launch and update migration are verified. |
| 3 | Cat, world and progression | Cat interactions, weather/time behavior, rewards, collection goals and future-area progression are complete. |
| 4 | Personal gift reveal | Mailbox/letter flow is complete; owner supplies private wording locally. |
| 5 | Device acceptance | Phone/tablet touch, save, reload, offline and install/update behavior pass. |
| 6 | Final visual production | Only now produce/integrate the final art pack, animation and scene polish. |
| 7 | Release candidate | Final regression, accessibility, performance and release notes pass. |

If a phase slips, cut optional polish and keep final artwork at the end. Do not compromise save reliability or core-loop correctness.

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
