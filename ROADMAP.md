# Little Garden: Personal Gift Roadmap

> **Revised product direction (Dec 25, 2026):** Little Garden is a compact, deep, player-owned garden, not a large world or a task simulator. The gameplay target is to create the garden, grow distinctive flowers and spend time in it. See [GAME_VISION.md](GAME_VISION.md), [CORE_GAMEPLAY_DESIGN.md](CORE_GAMEPLAY_DESIGN.md) and [WORLD_INTERACTION_DESIGN.md](WORLD_INTERACTION_DESIGN.md). These are target specifications; proposed mechanics are not implemented until code and acceptance evidence confirm them.

> Goal: Create a small, cozy and personal garden world to give as a New Year gift. This is not a commercial game or a public product. Prioritize gameplay, little discoveries, the cat, progression, save reliability and the letter experience. Artwork and visual polish come last; until then, keep the simple procedural Canvas drawings.

## 1. The garden's spirit and non-negotiable decisions

- **A personal garden world:** full-screen, mobile-first and comfortable in portrait orientation. PWA is simply the delivery format that makes the garden easy to open on a phone/tablet and usable offline.
- **2.5D is the approved whole-world visual direction:** the complete scene will use a coherent pseudo-3D presentation built on the existing 2D isometric Canvas. The world, occupancy, simulation and saves remain logically 2D; no real 3D engine is planned. See [#187](https://github.com/deniz0706/little-garden/issues/187).
- **Production visuals remain deferred:** keep simple procedural Canvas drawings while gameplay and the gift experience are being completed. Do not start final sprite production, import the archived art pack or polish the scene early.
- **Final visual phase:** after gameplay/gift acceptance, build final artwork against the approved 2.5D camera, depth, anchor, lighting and occlusion contract.
- **Small but alive:** one home garden, six flower species, one cat, a meaningful care/collection/decoration loop, small discoveries and a personal letter.
- **Gentle play:** no plant death, hunger, illness, punitive streaks, forced daily chores or grind.
- **Local and offline:** no account or server; garden progress stays on the device.
- **Privacy:** never commit personal letter text, names, secrets or private content into the public repository. The letter body is supplied by the owner and injected locally/configured privately.
- **Function first:** do not begin artwork until gameplay, progression, save reliability, cat/world interactions and the personal gift moment are complete.

## 2. Current implementation snapshot (audited Dec 25)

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

Remaining gift checks:
- Complete gameplay acceptance on touch: full garden loop, repeated taps/reloads, decoration move/place/remove and exact reward persistence.
- Complete cat/world interactions that materially improve the gift experience; keep purely cosmetic animation polish for the final art phase.
- Final private letter wording must be supplied/configured locally; do not commit personal text publicly.
- Automated Chromium coverage now verifies the versioned app-shell cache, offline cold launch/reload and JSON backup export/import into a fresh browser profile with exact gameplay-state comparison. Installed-device cache update migration, clean-install/update-install and real-device gameplay acceptance remain gift checks.
- Background music is optional and remains out of the critical path.
- Final art quality, composition, animation and asset acceptance are explicitly deferred until all gameplay and gift-reveal milestones are complete.

A merged PR or green CI run is not proof of touch-device acceptance. Keep implementation status, automated-test status and device approval separate. Visual-art acceptance is not a current gift check because final artwork is deferred.

## 3. Workstreams and priorities

Implementation status uses `[x]` for verified in the current build, `[~]` for partial or awaiting acceptance, and `[ ]` for not yet implemented. Proposed work packages below are roadmap additions, not claims that these features already exist.

### P0-A: Valid garden plots and meaningful meadow expansion ([#145](https://github.com/deniz0706/little-garden/issues/145)) **Implemented in PR #158**
- [x] Define explicit plantable cells in the Home Garden and the three meadow beds; reject tools on paths, pond, structures, mailbox access and reserved cells.
- [x] Make the six-flower meadow unlock add exactly three genuinely new usable beds.
- [x] Preserve existing valid planted plots and migrate legacy state without silently deleting progress.
**Acceptance:** verified by merged PR #158; issue #145 is closed. Tablet acceptance was performed on Huawei MatePad 11.5 S; other device acceptance remains separate.

### P1-A: Soil lifecycle and watering feedback ([#146](https://github.com/deniz0706/little-garden/issues/146)) **Implemented in PR #158**
- [x] Define plot transitions from prepared soil through planting, bloom, harvest and reuse.
- [x] Add a safe reset action for empty prepared soil; never clear a growing plant accidentally.
- [x] Make hand watering and daily rain share one bounded, understandable benefit.
- [x] Show whether watering support has already been applied.
**Acceptance:** implemented in merged PR #158; issue #146 is closed. Device acceptance remains distinct from automated validation.

### P0-B2: Integrated production and progression economy ([#147](https://github.com/deniz0706/little-garden/issues/147)) **Implemented**
- [x] Balance seed costs, harvest rewards, one-time discovery bonuses and decoration costs as one closed economy.
- [x] Verify a fresh save can reach all six flower discoveries without a currency soft-lock or grind.
- [x] Keep collection and meadow unlock as the long-term progression spine.
- [x] No bouquet/crafting/flower-selling system is in scope.
**Acceptance:** all six species and the meadow are reachable through normal relaxed play; rewards cannot be farmed unintentionally.

### P1-B3: Cat, object and discovery integration ([#148](https://github.com/deniz0706/little-garden/issues/148)) **Partial; device acceptance open**
- [x] Connect cat behavior to valid walkable areas and placed cat objects.
- [~] Add and validate player-triggered interactions and meaningful object/flower/visitor reactions; PR #164 adds visitor approach/reaction behavior and remains unmerged.
- [x] Record only selected memorable first-time cat/world moments in the collection.
**Acceptance:** the cat participates in garden life without care meters, chores or penalties.

### P1-B4: Shared world interaction and occupancy rules ([#150](https://github.com/deniz0706/little-garden/issues/150)) **Partial; device acceptance open**
- [x] Define shared cell categories for beds, paths, water, structures, decorations and interaction hotspots.
- [x] Use the same validation for gardening tools, decoration preview/placement/movement and cat destinations.
- [~] Keep inventory changes atomic across place, move, cancel and remove; automated QA exists in unmerged PR #160, with device acceptance outstanding.
**Acceptance:** systems agree on which spaces are occupied, walkable, plantable and interactive.

### P1-B5: Weather/time-driven garden life ([#149](https://github.com/deniz0706/little-garden/issues/149)) **Partial; device acceptance open**
- [x] Connect a restrained set of procedural ambient moments to weather and the four local-time periods.
- [~] Let selected moments trigger calm cat reactions; PR #164 adds visitor approach/reactions but remains unmerged. Ambient moments do not create chores or rewards.
- [x] Recalculate on app resume; never require background timers or scheduled visits.
**Acceptance:** weather/time changes atmosphere and small behaviors without changing core plant access or creating chores.

### P0-H: First opening and first few minutes ([#140](https://github.com/deniz0706/little-garden/issues/140))
- [~] Review the first-launch sequence from opening the garden through naming the cat and making the first planting action.
- [x] Add a brief, dismissible interaction hint for tap, camera movement and garden tools; do not add a long tutorial. (Implemented in merged PR #194; full first-visit acceptance remains open.)
- [~] Make the first useful action obvious without covering the garden or forcing a rigid sequence.
- [ ] Check that the mailbox is noticeable as a discoverable object without interrupting the first visit.
**Acceptance:** a first-time player can understand how to interact, name the cat and begin planting without external instructions; returning visits do not replay onboarding unnecessarily.

### P0-I: Living garden moments and discoveries ([#141](https://github.com/deniz0706/little-garden/issues/141))
- [~] Define a small, restrained set of ambient visitors and events (a butterfly visitor is implemented; broader ambient variety remains).
- [~] Add occasional world moments that can be noticed without requiring a response or creating chores.
- [~] Expand cat reactions to nearby visitors and points of interest while keeping behavior calm and non-blocking.
- [~] Record only meaningful first-time discoveries so they can be revisited in the collection.
**Acceptance:** ambient events are infrequent, deterministic enough to test, inexpensive to render and never create deadlines, penalties or required daily attendance. Keep new creatures and effects procedural until the final art phase.

### P0-J: Collection and gentle progression ([#142](https://github.com/deniz0706/little-garden/issues/142))
- [x] Complete a compact collection view for the six flower species with discovered/undiscovered states.
- [~] Decide which cat/world moments deserve a discovery entry; avoid turning every ambient animation into a collectible.
- [~] Add a simple way to revisit discovered garden moments.
- [x] Define bounded, one-time rewards for selected meaningful discoveries; persist claim IDs atomically to prevent duplicate rewards.
- [x] Review the progression path from first flower to the six-flower meadow unlock and ensure it feels understandable without grinding.
**Acceptance:** collection state survives reload and backup/restore; rewards cannot be claimed twice; no currency is required to unlock the meadow.

### P0-K: Decoration placement quality ([#143](https://github.com/deniz0706/little-garden/issues/143))
- [ ] Add a clear placement preview/valid-placement feedback before committing a decoration.
- [ ] Prevent placement over flower plots, paths, mailbox, cottage access and other essential interaction zones.
- [ ] Verify move, cancel, remove and inventory-return behavior, including after reload.
- [ ] Audit isometric draw ordering and ground anchors for placed objects.
**Acceptance:** invalid placements are clearly rejected, moving an item never duplicates or loses it, and essential garden interactions remain reachable by touch.

### P1-L: Time, seasons and atmosphere ([#144](https://github.com/deniz0706/little-garden/issues/144))
- [~] Complete the four local-time periods (morning, afternoon, evening, night) with restrained ambient changes.
- [~] Review cat preferences and behavior across the day without making them time-gated chores.
- [ ] Decide whether seasons change automatically, are selected manually or remain a single spring setting for this gift.
- [ ] Only if the seasonal scope is approved, implement a lightweight season state and define how it affects ambience and plants.
- [x] Add reduced-motion behavior and verify readable contrast, safe areas and phone/tablet layouts (implementation merged; full device/layout acceptance remains tracked separately).
**Acceptance:** time-derived ambience updates after resume and never depends on background timers. Seasonal simulation is not assumed until its scope is explicitly chosen.

## 3.5 Whole-world 2.5D rendering direction (new decision, Dec 25)

Issue [#187](https://github.com/deniz0706/little-garden/issues/187) tracks the whole-world transition. This is not a cat-only rotation fix and not a real-3D engine migration.

- Apply one consistent pseudo-3D visual language to terrain, paths, pond/water, soil and planting beds, flowers/growth stages, trees and plants, cottage/structures, fences/props, decorations, mailbox, cat, ambient visitors and effects.
- Keep the world logically 2D: world coordinates, occupancy, plantable/walkable cells, pathfinding, hit testing, simulation and persistence remain independent from visual depth.
- Use a shared renderable contract with world position, ground-contact anchor, visual bounds, depth key, optional shadow and explicit occlusion behavior.
- Sort by logical ground contact, not sprite top/height. Use front/rear layers or masks for tall objects when a single anchor cannot represent occlusion.
- Establish one camera projection, scale, perspective and light direction. Keep current pan/pinch behavior; camera rotation is not required.
- Build the technical foundation with procedural/test geometry first. Final production sprites, archived asset-pack integration, terrain autotile artwork and polish remain deferred until gameplay, progression, persistence and gift handoff are complete.
- Existing related work: #174 directional character animation, #175 cat/soil depth, #177 terrain seams. Track the integrated architecture and acceptance in #187.
- Acceptance requires automated regression plus separate phone/tablet physical-device evidence. A green CI run is not device approval.

## 4. System dependency map and intended gameplay contract

The garden is designed as connected loops, not isolated feature checkboxes:

1. **World-space rules → gardening and decoration:** a single occupancy/validity model determines which cells are plantable, walkable, reserved, occupied or interactive. (#145, #150, #143)
2. **Plot lifecycle → flower production:** valid bed → prepare → plant → optional bounded watering/rain → elapsed growth → bloom → harvest → reusable bed. (#145, #146)
3. **Flower production → economy → collection → expansion:** seeds are purchased, flowers are grown and harvested, Yaprak funds future seeds/decor, unique species fill the collection, and six species unlock exactly three new meadow beds. (#142, #145, #147)
4. **Decorations → world occupancy → cat behavior:** placed objects occupy valid space, remain reachable, and selected cat objects invite autonomous or player-triggered interactions. (#143, #148, #150)
5. **Weather/time → plants, cat and ambient life:** rain may provide the same bounded watering benefit as hand watering; weather/time can change ambience and selected behavior, never create chores. (#141, #144, #148, #149)
6. **First visit → first successful action → mailbox discovery:** onboarding teaches only the minimum, then gets out of the way. (#140)

### Explicit design decisions
- Only designated garden beds are plantable. Do not allow hoeing arbitrary map cells.
- The three meadow beds are a real expansion, not cosmetic unlocks.
- Harvested flowers feed the current collection and Yaprak loop. Do not add bouquet crafting, selling or a second currency by default.
- Empty prepared soil can be reset safely; growing plants cannot be cleared by an accidental reset action.
- Hand watering and rain use one documented bounded bonus rule. No stacking exploit and no requirement to water.
- Decorations, gardening tools and cat path destinations share world-space occupancy rules.
- The cat may have memorable interactions, but no hunger, thirst meter, feeding, cleaning, illness, death, affection decay or compulsory play.
- Ambient visitors are occasional and skippable. Only a small number of meaningful moments enter the collection.
- Seasons remain undecided until #144; do not implement a season simulation without an explicit scope choice.
- All new persistent discovery/onboarding/plot data must preserve existing saves and JSON backup compatibility.

## 5. Dependency-aware implementation order

1. #145 valid plots and meadow beds.
2. #150 shared world occupancy/interaction rules, coordinated with #143 decoration placement.
3. #146 plot lifecycle and watering semantics.
4. #147 end-to-end economy and six-flower progression, coordinated with #142 collection.
5. #140 first-visit onboarding, then #148 cat/object/discovery integration.
6. #141 ambient moments and #149 weather/time integration, coordinated with #144.
7. Real-device/save/offline gift checks in #4 and #5.
8. Final art phase only after all gameplay and gift experience work is complete.

Dependencies are intentional: do not build ambient collection rewards before the collection/save model is defined, and do not polish placement preview before the shared occupancy rules exist.

## 6. Cross-system quality assurance (new audit package, Dec 23)

The mechanics audit is extended with reliability, interaction, privacy and device-quality coverage. These are implementation and verification tasks, not permission to expand the game with extra systems.

### P0: Save integrity, private content and regression control
- [~] **#151 Save integrity:** automated coverage now exercises interrupted-write recovery, malformed/unsupported imports, migrations, fallback paths and atomic restore; real quota/eviction and installed-device behavior remain unverified.
- [~] **#156 Personal gift privacy/handoff:** local-only editor and automated privacy checks exist; complete the end-to-end privacy audit, offline install check and owner-side final setup.
- [~] **#157 QA master matrix:** the matrix and evidence notes are maintained; physical-device rows and remaining gift handoff checks are still open.
- [~] **#4/#5 final acceptance:** automated browser checks exist; real phone/tablet gameplay, install/update and offline acceptance remain.

### P1: Cross-system edge cases and quality
- [ ] **#152 Inventory transactions:** purchase, reward, placement, move, cancel, remove and refund are atomic; no negative balance, duplicated object or lost item.
- [x] **#153 Deterministic simulation:** clock rollback/forward, midnight, date/timezone changes, long absence, rain deduplication and resume edge cases are covered; issue #153 is closed.
- [~] **#154 Interaction/accessibility:** reduced-motion and mobile accessibility fixes are merged; the full control/hit-region and device interaction audit remains open.
- [ ] **#155 Performance/compatibility:** profile Canvas, memory, idle/background work and large object counts on phone/tablet; test viewport resize/orientation and supported browsers.

### QA dependency order
1. #157 establishes the traceable matrix and records the baseline.
2. #151 validates persistence and recovery before any new persistent state is accepted.
3. #152 validates inventory/economy transactions alongside #147 and world placement #143/#150.
4. #153 validates time/weather/growth alongside #144/#146/#149.
5. #154 validates interaction flows alongside #140/#143/#145/#150.
6. #155 profiles the integrated world after the interaction and ambient systems stabilize.
7. #156 and existing #4/#5 complete privacy, offline and installed-device gift handoff checks.
8. Run the full #157 regression matrix; only then begin final artwork.

### Cross-system regression scenarios
- Fresh save → first planting → harvest → purchase → six unique flowers → exactly three meadow beds → save/reload → backup/restore.
- Rapid taps and interrupted purchase/place/move/cancel/remove; inventory and Yaprak remain exact.
- Corrupt/unsupported backup and interrupted save; valid current progress remains recoverable.
- App closed for a long interval; growth is correct, rain is not duplicated and no absence penalty occurs.
- Clock moved forward/backward and local date/timezone changed; no negative growth, reward exploit or save corruption.
- Long session with many plants/decorations/ambient visitors; no runaway memory, timers or blocked controls.
- Clean install, update install and offline cold launch; progress and local-only letter behavior remain correct.

### Completion language
Track four separate states: **implemented**, **automated-tested**, **manual-tested**, and **real-device-verified**. A code checkbox or green CI alone is not evidence of all four. Keep deferred art and terrain/autotile outside these QA gates.

### Final phase: Visual production (intentionally deferred)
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

### P1: Comfortable use and device compatibility
- [x] Optional sound-effects toggle, off by default; short local Web Audio cues only after user gesture.
- Background music toggle/track remains open; no music file is integrated yet.
- Reduced-motion option and readable contrast.
- Touch targets, safe-area insets, portrait/landscape fallback behavior.
- Performance check on mid-range mobile hardware and tablet.
- Clean-install and update-install acceptance tests.
- Gereksiz sürüm/yayın hazırlığı işleri yok; yalnızca hediyeyi açıp kullanmayı etkileyen son kontroller.

## 7. Critical path and schedule

This sequence is a work plan for completing the gift. The priority order runs from gameplay to visuals.

| Phase | Milestone | Exit condition |
|---|---|---|
| 1 | Core garden loop | Touch-first plant, water, growth, harvest, shop, collection and decoration flows pass end-to-end tests. |
| 2 | Save reliability and offline | Newest-valid-save recovery, backup round-trip, offline cold launch and update migration are verified. |
| 3 | Cat, world and progression | Existing cat/world interactions are validated; the first-opening flow, meaningful discoveries and collection progression are complete. |
| 4 | Personal gift reveal | Mailbox/letter flow is complete; owner supplies private wording locally. |
| 5 | Device acceptance | Phone/tablet touch, save, reload, offline and install/update behavior pass. |
| 6 | 2.5D rendering foundation | Implement and validate the shared whole-world camera, anchor, depth and occlusion contract in procedural/test geometry (#187); do not start production art. |
| 7 | Final visual production | Only now produce/integrate the final art pack, animation and scene polish against the approved 2.5D contract. |
| 8 | Final gift handoff check | The garden opens; the letter is personalized locally; saving, offline use and core interactions have been checked. |

If a phase slips, cut optional polish and keep final artwork at the end. Do not compromise save reliability or core-loop correctness.

## 8. Definition of done

A task is complete only when:
- its acceptance criteria are met;
- it is tested on a touch viewport/device when relevant;
- persistence/reload behavior is checked when state changes;
- the issue is updated with evidence and known limitations;
- the PR is reviewed and CI passes.

A merged PR is not proof that the feature works on a real device. Keep implementation status, test status and visual approval separate.

## 9. Explicitly out of scope for this gift

- Multiple large regions or an endless map.
- Real 3D rendering/engine migration (pseudo-3D / 2.5D Canvas presentation is explicitly in scope), multiplayer, accounts, cloud sync or server economy.
- Real-money purchases, ads, competitive leaderboards or daily streak pressure.
- Cat hunger/illness/death or plant death.
- A full narrative quest system.
- Complex camera rotation, pathfinding simulation or physics.
- Unapproved personal content in public source.

## 10. Related specifications

- [Game Design](GAME_DESIGN.md): player experience, world layout, mechanics and content.
- [Technical Design](TECHNICAL_DESIGN.md): renderer, data model, persistence and PWA architecture.
- [Art Bible](docs/ART_BIBLE.md): visual rules and asset acceptance.


## 10.5 Gemini research report and 36 proposal decisions

The complete 32-page research report has been reviewed and reconciled against the current design direction. The full analysis, all 36 proposal decisions (Ö1–Ö36), report limitations, current issue/PR mapping, gameplay-loop model and staged priorities are recorded in [GEMINI_RESEARCH_REVIEW.md](GEMINI_RESEARCH_REVIEW.md).

Important: the report inspected an older `main` snapshot and could not access several design/code files. Its old implementation and PR/issue statuses are historical evidence only. The review does not reopen completed work, duplicate existing issues, claim unverified features, or authorize implementation by itself. The five decision labels and implementation guardrails in that review are authoritative for handling these research suggestions.

## 11. Gameplay redesign workstream (approved direction, proposals not yet implemented)

This workstream supersedes the old assumption that completing the existing plant/water/harvest loop alone is sufficient gameplay acceptance. It does not invalidate completed engineering work or authorize immediate code changes.

### Design authority
- [GAME_VISION.md](GAME_VISION.md): product promise, scope, pillars and non-goals.
- [CORE_GAMEPLAY_DESIGN.md](CORE_GAMEPLAY_DESIGN.md): garden design, growing depth, projects, pond, cat, economy, collection, feedback and UI.
- [WORLD_INTERACTION_DESIGN.md](WORLD_INTERACTION_DESIGN.md): map composition, spatial roles, pond requirements, object interactions and access rules.
- [GAME_DESIGN.md](GAME_DESIGN.md): current game specification plus the revised direction summary.
- [TECHNICAL_DESIGN.md](TECHNICAL_DESIGN.md): technical and persistence constraints remain authoritative for implementation.

### G0 static source-audit checkpoint (25 Dec 2026)

- [x] Inspected the current 15×15 map dimensions, 12 home-bed cells, three meadow-bed cells, pond/water footprint, bridge/path exceptions, reserved regions, shared tile classifier, cat walkability and camera zoom limits in the current `main` source.
- [x] Compared the current pond, cat, weather/time, ambient, collection and persistence foundations against the design proposals and existing issues.
- [x] Recorded the static findings, compatibility risks and a proposed first runtime-only interaction slice in [DESIGN_TO_CODE_AUDIT.md](DESIGN_TO_CODE_AUDIT.md).
- [ ] Physical phone/tablet screenshots, camera/touch review, current-main exact CI run and final 12+3 bed composition review remain open. The static audit is not device acceptance.
- [ ] No code, map coordinates, save schema or player data changed during this checkpoint.

### Priority G0: Design and audit before implementation
- [ ] Audit current map coordinates, screen composition, bed placement, pond footprint, paths, reserved cells, camera bounds and object interaction hotspots.
- [ ] Compare the current 12 main beds and three meadow beds against access, composition, available design space and actual gameplay value. Do not remove beds before this review.
- [ ] Map each existing mechanic to current implementation, tests, save fields and open GitHub issues.
- [ ] Mark each new idea as current, proposed, open or explicitly out of scope.
- [ ] Identify any proposed persistent state and specify IndexedDB migration plus JSON backup/import compatibility before implementation.
**Acceptance:** a traceable design-to-code gap analysis exists; no gameplay code or save schema is changed merely to document the direction.

### Priority G1: Make the existing small garden feel composed
- [ ] Define a cohesive spatial composition for cottage/veranda/mailbox, growing area, pond/natural area and paths/transitions.
- [ ] Improve spatial relationships and breathing room without expanding the world.
- [ ] Specify a believable pond silhouette, shoreline, accessible edge and one interaction destination.
- [ ] Preserve shared occupancy rules, essential paths, mailbox access and cat walkability.
**Acceptance:** a map/layout proposal is validated against actual coordinates and touch navigation. Final terrain art remains deferred.

### Priority G2: Make garden design a real player activity
- [ ] Define the smallest useful bed creation/resize/reshape model within approved gardening zones.
- [ ] Define flower arrangement and placement feedback.
- [ ] Define safe move/remove/cancel and a feasible undo approach.
- [ ] Keep paths, water, structures and reserved cells non-plantable.
- [ ] Validate inventory/world occupancy atomicity with #152 and shared rules #150/#143.
**Acceptance:** player gains expressive freedom without arbitrary planting, blocked interactions, item loss or save corruption.

### Priority G3: Deepen the six existing flower species
- [ ] Define distinct, legible species identities and gentle growing preferences.
- [ ] Explore optional grouping/adjacency and visual composition benefits.
- [ ] Define meaningful first-discovery and collection details.
- [ ] Keep all plants viable and avoid hidden harsh penalties or a single optimal crop.
**Acceptance:** each initial species creates a meaningful aesthetic or cultivation choice; the system remains calm and understandable.

### Priority G4: Connect garden projects and world interactions
- [ ] Define optional, deadline-free garden projects with multiple valid outcomes.
- [ ] Make project completion visible in the world rather than only a badge/counter.
- [ ] Prototype one excellent pond interaction before adding more.
- [ ] Improve cat interactions through optional behavior and short player-triggered moments, never care meters.
- [ ] Keep birds/insects as restrained atmosphere-first visitors.
**Acceptance:** the garden offers meaningful destinations and optional goals without chores, streaks or notification spam.

### Priority G5: Action feedback and UI coherence
- [ ] Audit prepare, plant, water, harvest, place, move, remove and discovery feedback.
- [ ] Ensure the world visibly responds; generic status text remains secondary.
- [ ] Keep the garden visually dominant and reduce unnecessary overlays/taps.
- [ ] Verify touch, reduced-motion and readable feedback on phone and tablet.
**Acceptance:** the player can understand what changed without relying on repeated toast messages.

### Final phase: artwork remains last
- [ ] Revisit final composition, terrain/autotile, sprites, cat animation, water, lighting, sound and 2.5D visual polish only after gameplay rules and gift acceptance stabilize.
**Acceptance:** visual production supports validated mechanics and does not force changes to save formats or touch behavior.

### Implementation guardrails for this workstream
- No implementation PR should combine unrelated systems or silently change scope.
- No persistent-state changes without a reviewed IndexedDB migration and JSON backup/import tests.
- Preserve all existing valid planted plots, inventory, currency, discoveries, cat state and private-letter privacy.
- No map expansion, extra currency, plant death, pet-care obligations, daily rewards, streaks, grind, bouquets, flower selling or large quest systems.
- CI green is not physical-device acceptance; phone and tablet verification remain distinct.
- Keep all visual-art and terrain/autotile tasks deferred until the final phase.

## Permanent non-negotiable rule: private personal gift, never a public release

Little Garden is being made solely as a personal New Year gift for the creator's girlfriend. **It is not a public-release game, and it must never be turned into one.** This is a foundational constraint, not a temporary launch strategy or a decision to revisit during polish.

- The intended experience is for its creator and its one intended recipient. Optimize for their personal, intimate, memorable garden, not a market or general audience.
- Do not plan or build a public launch, public beta, public distribution campaign, marketing, monetization, storefront release, broad user acquisition, audience growth, or public-release readiness.
- Do not add features solely for marketability, broad-market appeal, analytics/telemetry, account systems, server scale, moderation, or support of a public player base.
- Do not turn private gift setup, the letter, or personal details into public-facing content. Preserve the existing local-only privacy rules for the letter and personal data.
- Phone/tablet compatibility, PWA installation, offline behavior, reliability, accessibility and QA exist to make this private gift work beautifully for its creator and recipient. They are not steps toward a public launch.
- A public Git repository or a technically installable build does not change the game's private purpose and must never be interpreted as permission or intent to publicly release the game.
- If any older roadmap item, design proposal, issue, checklist or implementation suggestion implies a public product, treat it as out of scope and subordinate to this rule.

This rule may change only if the creator explicitly and directly changes it. Do not infer such a change from technical readiness, repository visibility, a PWA build, or a passing release checklist.
