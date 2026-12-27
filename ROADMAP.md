# Little Garden: Personal Gift Roadmap

## Gameplay maturity branch · based on c71c975

The following is branch evidence. Merge and deployment remain owner decisions. Earlier review snapshots are preserved below. See [QA](docs/P0_ACCEPTANCE_MATRIX.md), [the animation contract](docs/CAT_ANIMATION_SPEC.md) and [handoff](docs/OWNER_HANDOFF.md).

- [x] #210 #152 — Reproduced the ceiling of 54 (six first harvests × 4, two repeats × 2, milestones 26). After 20 for three seeds, 34 could not pay 47 for all paid decor. Keep starter counts 2/2/1/0/0/0, prices and bonuses. Replace harvest income with the table below. An empty garden below 2 Yaprak can recover one tulip seed. No repeat while a seed or plant exists.
- [x] #156 — Two read-only bundled placeholders. Only six unique discoveries expose the meadow message. No editor, automatic legacy draft deletion or text in exports.
- [x] #209 — [61 checks passed on bcb6145](https://github.com/deniz0706/little-garden/actions/runs/52103730027). Included in this branch. The shell test exercises actual reload requests under a subpath. v43 adds all current modules.
- [x] #151 #212 — Abort after database open preserves the unread record and stale mirror. Retry after reopening or explicitly restore a backup.
- [x] #211 — Pricing, purchasing, letters, timed behavior, travel, blended pose, drawing, effects and optional atlas now have independent boundaries. The app still coordinates input, navigation, persistence and world rendering.
- [x] #154 #174 #187 — Distinct tool, discovery, gate, pet and editing cues with static alternatives. Continuous orientation and distance-driven procedural poses. A matching display pot influences visits and an illuminated seat attracts the cat in the evening. Project recognition stays reversible. Suppress repeat project notices during the session.
- [~] #4 #5 #155 #157 — Automated evidence recorded. Physical Huawei MatePad 11.5 S and iPhone checks, sustained battery/thermal behavior, real quota and termination, installed updates, final text and handoff remain open. Production art and actual sheet acceptance follow these checks.

| Species | Seed | Harvest | Repeat net | Base hours |
|---|---:|---:|---:|---:|
| Lale | 2 | 4 | 2 | 4 |
| Papatya | 3 | 5 | 2 | 6 |
| Lavanta | 4 | 6 | 2 | 8 |
| Gül | 5 | 7 | 2 | 12 |
| Şakayık | 7 | 10 | 3 | 18 |
| Ortanca | 8 | 11 | 3 | 24 |

The pot starts in inventory. Bench, lantern, stone, bed, yarn and bowl cost 8/6/3/12/10/8. Harvesting each species once yields 43 + 26 − 20 = 49 before decor. In the three simulations, discovery-first took 6 harvests (72 serial growing hours), and decor-first took 10 or 8 (90 or 82). These are unwatered single-bed totals. Parallel planting and offline growth reduce active waiting. Planting three starter species together funds all remaining species after eight hours, then the last three can grow together in 24 hours.

## Historical post-#208 review and remaining work (Dec 27, 2026)

This is the consolidated Claude + ChatGPT review register. Findings are not completion claims. #207 and #208 are merged; #209 is open, with the latest exact-head validation failing (run 52102051311). The owner observed that normal browsing stayed stale while private browsing loaded the new version. Fix the failed validation before merging #209 and physically verify the installed update without erasing garden progress.

### Claude review snapshot (reported static review, not independent hardware scores)

| Area | Before #208 | After #208 |
|---|---:|---:|
| Overall | 5.5 | 6.5 |
| Gameplay | 6 | 7.5 |
| Cat and living world | 7.5 | 8 |
| Visuals | 3.5 | 4.5 |
| Economy | 3 | 3 |
| Save reliability | 8.5 | 9 |
| Code quality | 4 | 5.5 |
| Tests | 6.5 | 7.5 |
| Usability/accessibility | 7 | 7.5 |
| Gift feeling | 4.5 | 5.5 |

Strengths to preserve: bed/flower moving and undo, interactive pots/lamps, flower grouping and four garden projects, eight-direction cat gait, cross-pond bridge and time-of-day lighting; redundant enqueueSplitHouse and missing drink state were fixed, with improved offline-update handling. Claude inspected PR/code and relied on reported test results; visual scoring was static, not a device inspection.

### Findings before this branch

| Priority | Finding / acceptance gap | Tracking |
|---|---|---|
| P0 | Economy: reported maximum 54 earned Yaprak, 34 after required seed costs, versus 47 for all paid decoration types; repeat harvest income does not exceed cheapest seed price. Reproduce numbers; make relaxed repeatable net income, no soft-lock, and all existing flowers/decor obtainable. | #210, #147 (historical), #152 |
| P0 | Gift: existing editor exposes meadow note early and local-only text varies by device. Bundle owner-authored welcome and meadow letters, read-only; gate second note behind six species; test legacy saves, offline and fresh profiles. | #156 |
| P0 | Updates: normal/incognito discrepancy; #209 v36 fresh precache and reconnect/resume update checks; latest CI failed; no claim of merge or hardware fix. | #209, #5 |
| P0 | Physical acceptance: complete fresh-save-to-meadow, purchase/cancel/undo, PWA clean/update install and offline, backup transfer, interrupted save and real OS storage constraints. | #4, #5, #151, #152, #157 |
| P1 | Action feedback: ring alone is not distinctive hoe/plant/water/harvest motion; small procedural feedback with reduced-motion alternative and no blocking. | #154, G8 |
| P1 | Code quality: app.js remains large after three new modules; extract tested responsibilities incrementally, no rewrite. | #211 |
| P1 | Phone/tablet verification: direction and occlusion across moving objects, depth and camera fit, touch and safe areas, sustained performance/memory, background/audio lifecycle. Browser sample (1200 frames, 63 decor, 15 plants, reported p95 CPU ~6.5ms, stable nodes/listeners) is not hardware FPS. | #174, #187, #154, #155, #157 |
| FINAL | Coherent 2.5D art, continuous terrain, flower stages, cat sprites, environment, gift-reveal visuals and restrained animation polish. Keep asset work last. | #187, #177, #3, #11, #12, #65 |

ChatGPT review notes: preserve save reliability and private-gift scope; reconcile historical roadmap/test-matrix snapshots when touching their respective workstreams. Device verification must identify the exact build and distinguish automated browser, manual browser and actual hardware evidence. Optional fish, continuous ambience/music, seasons and further feature expansion are not blockers and remain deferred. The next implementation pass should prioritize economy and letters, with the cache regression tracked independently, then repeat QA before production art. No new accounts, public launch, monetization or scope expansion.

## Integration branch evidence

[PR #208](https://github.com/deniz0706/little-garden/pull/208) includes #207. Both are merged (verified Dec 27; #208 merge `91c0a98`). Checkmarks below reflect the earlier branch implementation evidence through c9170cd, not physical acceptance. Older main and deployment reports describe their original revisions. See the [test matrix](docs/P0_ACCEPTANCE_MATRIX.md) for the current split.

- **G0–G1** — Retain the 15×15 grid and 12+3 plots. Cross the water at x=4 from y=9 to y=5. The approach joins the cottage, mailbox and marked meadow gate. Test shore taps separately from the deck. The cat can pause by the pond. No fish system is planned in this pass.
- **G2–G3** — Shape clusters by preparing or clearing eligible cells. Move or swap beds, including growing flowers. Preview and cancel object placement, drag after holding or use taps, and undo one compatible edit. Stones remain walkable. Pots display discovered species. Six profiles describe shape, habitat and neighbors without growth penalties. The selected seed already persists. Reassess any additional shortcut on hardware.
- **G4–G5** — Use a lamp, invite the cat or arrange a seat. The first sitting-corner slice (a21210a) was validated before extending the book (f34fd39). The four places reflect the current layout and can change freely. There are no claim flags or payouts.

| Place | Example | Alternative nearby arrangement |
|---|---|---|
| Quiet corner | Bench and pot | Bench and lamp |
| Cottage approach | Stone and lamp | Stone and pot |
| Shore | Pot and bench | Pot beside a planted bank bed |
| Open meadow | Two planted beds | One planted bed near decor |

- **G6–G7** — Rest by a lit lamp can enter the existing book. Flower pairs attract a visitor. Four lighting periods complement weather, rain clearing and shelter. Short action sounds respect the sound preference. Continuous ambience and seasonal changes remain deferred.
- **G8–G9** — Check keyboard and touch cancellation, reduced motion, and immediate mailbox reading. The existing device-local note is a historical implementation; #156 now requires bundled, read-only owner-authored content, with the meadow note hidden until unlock. Envelope styling stays in the final phase.
- **#187** — Procedural gait, contact shadows, depth and split bridge rails are ready for device inspection. Final assets and sprite integration remain outside this branch.

> **P0 evidence index:** [P0 Acceptance Matrix](docs/P0_ACCEPTANCE_MATRIX.md) and [Physical-Device Acceptance Runbook](docs/P0_DEVICE_ACCEPTANCE_RUNBOOK.md). They separate implementation, automated validation, physical-device acceptance and owner-only handoff.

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
- **Privacy and gift content (owner decision, Dec 27):** the owner will supply the two canonical letters for bundling in the game, identical on every device. The owner accepts that bundled letter wording is visible in public source; do not commit actual wording until supplied, or any unrelated personal data/secrets. The recipient must not have an editor; meadow unlock is a gameplay surprise, not a secrecy guarantee.
- **Function first:** do not begin artwork until gameplay, progression, save reliability, cat/world interactions and the personal gift moment are complete.

## 2. Historical implementation snapshot (audited Dec 25)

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
- Final owner-authored wording must be supplied later and bundled as read-only content; fix the premature meadow-note editor exposure under #156.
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

### P0-B2: Integrated production and progression economy ([#147](https://github.com/deniz0706/little-garden/issues/147), [#210](https://github.com/deniz0706/little-garden/issues/210)) **Renewable on the maturity branch**
- [x] Rebalance seed costs, harvest rewards, one-time discovery bonuses and decoration costs into a sustainable economy (#210).
- [x] Initial six-flower path was verified under #147; prove no soft-lock across purchase orders and old saves under #210.
- [x] Keep collection and meadow unlock as the long-term progression spine.
- [x] No bouquet/crafting/flower-selling system is in scope.
**Acceptance:** all six species, meadow and all decoration types are reachable through relaxed play, with renewable positive net income, no permanent currency soft-lock and no duplicate one-time rewards.

### P1-B3: Cat, object and discovery integration ([#148](https://github.com/deniz0706/little-garden/issues/148)) **Partial; device acceptance open**
- [x] Connect cat behavior to valid walkable areas and placed cat objects.
- [~] Add and validate player-triggered interactions and meaningful object/flower/visitor reactions; PR #164 is merged; installed-device acceptance remains outstanding.
- [x] Record only selected memorable first-time cat/world moments in the collection.
**Acceptance:** the cat participates in garden life without care meters, chores or penalties.

### P1-B4: Shared world interaction and occupancy rules ([#150](https://github.com/deniz0706/little-garden/issues/150)) **Partial; device acceptance open**
- [x] Define shared cell categories for beds, paths, water, structures, decorations and interaction hotspots.
- [x] Use the same validation for gardening tools, decoration preview/placement/movement and cat destinations.
- [~] Keep inventory changes atomic across place, move, cancel and remove; automated QA from PR #160 is merged; installed-device acceptance remains outstanding.
**Acceptance:** systems agree on which spaces are occupied, walkable, plantable and interactive.

### P1-B5: Weather/time-driven garden life ([#149](https://github.com/deniz0706/little-garden/issues/149)) **Partial; device acceptance open**
- [x] Connect a restrained set of procedural ambient moments to weather and the four local-time periods.
- [~] Let selected moments trigger calm cat reactions; PR #164 is merged; installed-device acceptance remains outstanding. Ambient moments do not create chores or rewards.
- [x] Recalculate on app resume; never require background timers or scheduled visits.
**Acceptance:** weather/time changes atmosphere and small behaviors without changing core plant access or creating chores.

### P0-H: First opening and first few minutes ([#140](https://github.com/deniz0706/little-garden/issues/140))
- [x] Review the first-launch sequence from opening the garden through naming the cat and making the first planting action.
- [x] Add a brief, dismissible interaction hint for tap, camera movement and garden tools; keep it short and non-blocking (merged PR #194).
- [x] Make the first useful action obvious: prepare a designated bed, then plant the first seed.
- [x] Point the first-time player toward the mailbox after the first planting; browser tests cover the hint and mailbox interaction.
**Acceptance:** automated first-run and returning-player flows pass. Physical installed-device first-run and mailbox-discoverability acceptance remains open under #140/#4.

### P1-I: Living garden moments and discoveries ([#141](https://github.com/deniz0706/little-garden/issues/141))
- [x] Define a small, restrained set of ambient visitors and events (birds, butterfly, pollinator and fireflies).
- [x] Add occasional world moments that can be noticed without requiring a response or creating chores.
- [x] Expand cat reactions to nearby visitors and points of interest while keeping behavior calm and non-blocking.
- [x] Record only meaningful first-time discoveries so they can be revisited in the collection.
**Acceptance:** ambient events are infrequent, deterministic enough to test, inexpensive to render and never create deadlines, penalties or required daily attendance. Keep new creatures and effects procedural until the final art phase.

### P0-J: Collection and gentle progression ([#142](https://github.com/deniz0706/little-garden/issues/142))
- [x] Complete a compact collection view for the six flower species with discovered/undiscovered states.
- [x] Decide which cat/world moments deserve a discovery entry; eight selected cat/world moments are represented, without collecting every ambient animation.
- [x] Add a simple way to revisit discovered garden moments in the collection view.
- [x] Define bounded, one-time rewards for selected meaningful discoveries; persist claim IDs atomically to prevent duplicate rewards.
- [x] Review the progression path from first flower to the six-flower meadow unlock and ensure it feels understandable without grinding.
**Acceptance:** collection state survives reload and backup/restore; rewards cannot be claimed twice; no currency is required to unlock the meadow.

### P0-K: Decoration placement quality ([#143](https://github.com/deniz0706/little-garden/issues/143))
- [x] Add a clear valid/invalid placement preview before committing a decoration; preview and commit share the same validator.
- [x] Prevent placement over flower plots, paths, mailbox, cottage access and other essential interaction zones.
- [x] Verify move, cancel, remove and inventory-return behavior, including reload and repeated-tap/pointer-cancel cases.
- [x] Audit isometric draw ordering and ground anchors for placed objects; merged renderer fixes are covered by regression tests.
**Acceptance:** automated placement/transaction/projection checks pass. Current installed-device acceptance and larger-count/long-session profiling remain open under #143/#155.

### P1-L: Time, seasons and atmosphere ([#144](https://github.com/deniz0706/little-garden/issues/144))
- [x] Complete the four local-time periods (morning, afternoon, evening, night) with restrained ambient changes.
- [x] Review cat preferences and behavior across the day without making them time-gated chores.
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

Hosted PR previews are permanently disabled because the former Pages preview shared production browser storage. PR #201 removed the workflow, PR #200 updated the production cache to v31, and issue #199 is closed as not planned. Use local Chromium/Playwright CI; do not restore same-origin previews.

The mechanics audit is extended with reliability, interaction, privacy and device-quality coverage. These are implementation and verification tasks, not permission to expand the game with extra systems.

### P0: Save integrity, private content and regression control
- [~] **#151 Save integrity:** merged storage hardening and automated failure/recovery coverage are in main; genuine OS process termination, real quota/eviction and installed-device behavior remain unverified.
- [~] **#156 Personal gift privacy/handoff:** bundled placeholders and unlock gating tested on branch. Owner wording and installed-device handoff remain.
- [~] **#157 QA master matrix:** [docs/P0_ACCEPTANCE_MATRIX.md](docs/P0_ACCEPTANCE_MATRIX.md) consolidates current evidence; physical-device rows and owner handoff remain open.
- [~] **#4/#5 final acceptance:** automated browser checks pass; real phone/tablet gameplay, install/update, offline and backup-transfer acceptance remain.

### P1: Cross-system edge cases and quality
- [~] **#152 Inventory transactions:** purchase, reward, placement, move, cancel, remove and refund are atomic; no negative balance, duplicated object or lost item.
- [x] **#153 Deterministic simulation:** clock rollback/forward, midnight, date/timezone changes, long absence, rain deduplication and resume edge cases are covered; issue #153 is closed.
- [~] **#154 Interaction/accessibility:** reduced-motion and mobile accessibility fixes are merged; the full control/hit-region and device interaction audit remains open.
- [~] **#155 Performance/compatibility:** profile Canvas, memory, idle/background work and large object counts on phone/tablet; test viewport resize/orientation and supported browsers.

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
- Clean install, update install and offline cold launch; progress and canonical read-only letter behavior remain correct.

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
4. [x] Watering gives a bounded growth bonus; rain waters once per planting.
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
2. [x] Every harvest pays Yaprak. Milestones pay 2/8/16 once. Cat and world memories stay observational.
3. [x] Seeds and selected garden decorations, including cat bed, yarn toy and water bowl, are purchasable.
4. [x] A small meadow corner unlocks through six unique flower discoveries; no pay-to-unlock economy is present.
5. [x] No daily login streaks, energy timers, paid currency or grind loops.
6. [x] Flower discoveries and selected cat/world moments are revisitable.
**Acceptance:** reward sources and costs are visible, balanced for a short cozy experience and saved atomically with the action that earns/spends them.

### P0-F: Letter and personal touch
1. [x] Mailbox near the cottage is the discovery point.
2. [x] Opening it triggers a letter modal/reveal.
3. [x] The mailbox presents a personal-style letter, not a memory archive.
4. [x] Replace the historical local-only letter editor with canonical owner-authored bundled read-only letters (#156); final wording remains owner-supplied.
5. [x] Allow rereading after first discovery.
**Acceptance:** letter opens reliably on touch, text is legible, both letters are identical on all devices, meadow note remains hidden until unlocked, and modal can be closed accessibly.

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
| 4 | Personal gift reveal | Mailbox/letter flow is complete; owner supplies final wording for canonical content. |
| 5 | Device acceptance | Phone/tablet touch, save, reload, offline and install/update behavior pass. |
| 6 | 2.5D rendering foundation | Implement and validate the shared whole-world camera, anchor, depth and occlusion contract in procedural/test geometry (#187); do not start production art. |
| 7 | Final visual production | Only now produce/integrate the final art pack, animation and scene polish against the approved 2.5D contract. |
| 8 | Final gift handoff check | The garden opens; the bundled letter is readable and its meadow surprise is protected; saving, offline use and core interactions have been checked. |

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

The complete 32-page report and all 36 proposals (Ö1–Ö36) are recorded in [GEMINI_RESEARCH_REVIEW.md](GEMINI_RESEARCH_REVIEW.md). That document is the decision register and rationale. **This section is the execution roadmap:** it translates the accepted and modified proposals into ordered work packages, dependencies and acceptance criteria.

The report's old code/issue/PR snapshot is historical only. For the earlier baseline see the audit in [DESIGN_TO_CODE_AUDIT.md](DESIGN_TO_CODE_AUDIT.md), current code and current GitHub records.

### Proposal disposition at a glance

- **Accepted design directions:** Ö7, Ö12, Ö13, Ö15, Ö20, Ö23, Ö27, Ö33.
- **Accepted with constraints or modification:** Ö1–Ö4, Ö8–Ö11, Ö14, Ö16–Ö19, Ö22, Ö24, Ö26, Ö28, Ö35.
- **Existing work to verify, not duplicate:** Ö5, Ö29, Ö30.
- **Deferred to later/final phase:** Ö6, Ö10's visual treatment, Ö21, Ö25, Ö31, Ö32, Ö34, Ö36.
- **No proposal authorizes a feature simply by appearing in the report.** The work packages below define what is in scope and what evidence is required.

## 11. Gameplay redesign execution roadmap

The roadmap is ordered by dependency, not by the order in which ideas appeared in the report. Each phase must pass its exit criteria before dependent persistent systems begin. This remains a small, private garden gift, not a public-release plan.

### G0. Design-to-code baseline and device evidence
**Status: static source audit complete; physical composition review remains open.**

- [x] Audit the current 15×15 logical map, 12 home beds, three meadow beds, pond/water footprint, bridge/path exceptions, reserved regions, occupancy classifier, cat walkability and camera limits.
- [x] Audit current pond, cat, weather/time, ambient, collection and persistence foundations.
- [x] Record compatibility risks and the candidate first runtime-only interaction in [DESIGN_TO_CODE_AUDIT.md](DESIGN_TO_CODE_AUDIT.md).
- [ ] Capture and inspect current production screenshots on the intended phone and tablet at normal and zoomed camera positions.
- [~] Review the actual 12+3 bed composition, pond shoreline, paths, cottage/mailbox access and interaction hotspots against those screenshots.
- [x] Record the current-main-based validation run: PR #204 is based on current `main`, changes documentation only, and its exact-head validation passed all 54 workflow steps ([run #51819941758](https://github.com/deniz0706/little-garden/actions/runs/51819941758)). The current production Pages deployment also succeeded ([run #51820267917](https://github.com/deniz0706/little-garden/actions/runs/51820267917)).
- [x] Reconcile current-main merge state for the relevant implementation work: PRs #158, #160, #164, #191, #192, #194, #195 and #198 are merged; #200/#201/#203 are also merged. This is the historical #204 audit. PR #205 subsequently landed the pond interaction.
- [ ] Record physical touch/camera observations against the same deployed build.
**Exit:** one agreed map/composition baseline exists. No bed, coordinate, occupancy or save changes are made during this phase.

### G1. Make the pond a real, touchable destination
**Priority: first low-risk gameplay slice.** Related proposals: Ö15, a constrained part of Ö17 and the future cat/bench link in Ö13.

- [x] Implement one short-lived water ripple on a valid pond-water tap. Keep it runtime-only; no save field, reward, collection item or currency.
- [x] Derive the hit region from the pond's world anchor and current camera transform so it remains aligned after pan and pinch zoom.
- [x] Define input precedence: camera gestures, bridge/path, cat, mailbox and other existing hotspots must win when their targets overlap.
- [x] Bound the number and lifetime of ripples; avoid unbounded animation or continuous background work.
- [x] Respect reduced-motion with a static response or no expansion animation.
- [x] Test hit/miss, pan/pinch cancellation, zoom alignment, tap precedence, reduced-motion and unchanged save snapshots.
- [x] Only after the ripple works, assess one accessible pond-side pause/interaction point and a small number of shoreline details.
**Exit:** the pond has one reliable, tactile interaction on phone/tablet without stealing existing controls or changing persistent data.
**Not in this phase:** fish simulation, fishing, feeding, a pond minigame, a large shoreline catalogue or final water artwork.

### G2. Validate the garden's spatial composition and design tools
Related proposals: Ö5, Ö6, Ö7, Ö8 and the spatial requirements in WORLD_INTERACTION_DESIGN.md.

- [~] Use G0 screenshots to define four overlapping spatial roles: living area, growing area, natural/pond area and transition paths.
- [x] Decide whether the existing 12 home beds and three meadow beds create useful rhythm and access. Preserve them unless a measured alternative is demonstrably better.
- [x] Map the cottage/veranda/mailbox approach, pond edge, path continuity, seating and flower clusters. Keep the map compact.
- [x] Audit the existing decoration preview, move, cancel, remove, refund and occupancy behavior first; do not rebuild the already implemented placement foundation.
- [x] Prototype the smallest useful planting-bed creation/resize/reshape model only inside approved garden-design zones. Keep it separate from arbitrary map editing.
- [x] Define flower arrangement feedback and path/pot placement rules. Any new path or bed shape must use the shared world classifier and protect access.
- [x] Decide whether an undo history is feasible without introducing fragile save snapshots; begin with a bounded, reversible action if approved.
- [x] Evaluate stepping-stone paths and potted-flower display (Ö8) without creating a harvested-flower inventory.
- [x] Keep natural border styles (Ö6) as a visual-phase item, not a reason to start terrain/autotile work.
**Exit:** a tested spatial proposal and a minimal editing interaction preserve all existing plots, decorations, paths, mailbox access, cat walkability and backup compatibility.
**Persistence gate:** no map or bed-shape state is added until migration, legacy-save behavior, JSON export/import and rollback are specified and tested.

### G3. Give the six existing flowers distinct, gentle identities
Related proposals: Ö1, Ö2, Ö4 and Ö18.

- [x] Write a compact identity card for each of the six existing species using visible traits first: silhouette, mature shape, color and garden role.
- [x] Define soft location preferences for sun, shade and pond proximity. Every flower must remain viable in every currently valid bed.
- [x] Define optional grouping/adjacency as a visual composition benefit, not a hidden optimal-crop calculation.
- [x] Decide whether a small number of compatible groupings can invite an occasional pollinator. Do not add capture, feeding or collection chores.
- [ ] Add a small “last planted species” convenience only if touch testing shows repeated selection is genuinely cumbersome (Ö4).
- [x] Keep species notes concise and useful; do not build a large botany encyclopedia.
- [x] Balance any visual/discovery benefit without changing the existing six-species progression or creating a new currency.
**Exit:** each flower offers a legible aesthetic choice; preferred placements are gentle suggestions, not requirements or penalties.
**Dependencies:** G2's spatial zones and a review of existing flower/collection IDs. Any persistent species preference or discovery field requires a migration and backup round-trip tests.

### G4. Connect the cat, objects and small garden places
Related proposals: Ö7, Ö9, Ö11, Ö12, Ö13, Ö14, Ö16 and Ö17.

- [x] Audit existing cat behavior and object interactions against current code and #148 before adding anything. Preserve working petting, flower visits, weather shelter, resting and visitor reactions.
- [x] Define “cozy corner” (Ö7) as a spatial composition of a few nearby objects, not a score or collectible set.
- [x] Let the cat occasionally prefer a valid cozy corner or bench (Ö12/Ö13), with deterministic test hooks and safe fallback when the object is moved or removed.
- [x] Add only a few role-appropriate object reactions (Ö11): for example, a lamp toggle, a short bench pause or a brief yarn-toy response. Each must have a clear interaction and exit.
- [x] Review the cottage/veranda and birdhouse for one or two useful touch responses (Ö9); do not make every prop interactive.
- [ ] Consider a very small number of fish/reed ambience elements (Ö16) only after the pond interaction and performance budget are stable. No feeding, catching, death or upkeep.
- [x] Add slow blink/ear expression if useful (Ö14); exclude finger tracking unless it can be proven not to conflict with camera pan.
- [x] Keep shoreline objects sparse and preserve walkable pond access (Ö17).
**Exit:** the cat and selected objects make the garden feel inhabited without care meters, affection decay, blocked paths, daily chores or new mandatory interactions.
**Dependencies:** G1 pond destination and G2 spatial/occupancy validation. Do not duplicate behavior already present in main.

### G5. Add optional, player-authored Garden Projects
Related proposal: Ö33. This is the main long-term play-structure addition.

- [x] Define four open-ended outcomes: cottage entrance, pond edge, quiet sitting corner and meadow arrangement.
- [x] For each outcome, document multiple valid compositions rather than one exact item list or coordinate recipe.
- [x] Make the project emerge from the player's own placement and arrangement; never require repetitive action counts such as watering five times.
- [x] Show progress through the world itself. A small optional note may explain what the player has shaped, but no task dashboard should dominate the garden.
- [x] Decide whether completion is derived from current world state or needs a persistent claim marker. Prefer derived state; if a marker is necessary, specify migration and backup compatibility first.
- [x] Any reward must be modest, one-time and non-essential. Prefer a new design option or a collection note over currency inflation.
- [x] Projects must be pausable, resumable and deadline-free, with no streak, missed reward or notification pressure.
**Exit:** at least one project can be completed in multiple valid ways and is recognized reliably after reload without turning the garden into a checklist.
**Dependencies:** G2 spatial rules and G4 object/place interactions. Do not implement all four projects in one large PR; validate one vertical slice first.

### G6. Make discoveries memorable without bloating the collection
Related proposals: Ö22, Ö23, Ö24 and Ö25.

- [x] Select a very small set of meaningful rare moments, such as a rain-cleared view or the cat resting beneath a lit lamp (Ö23).
- [x] Give each moment a clear, testable trigger and a no-penalty fallback. No moment may be permanently missable because the player was offline.
- [x] Keep environmental details (Ö22) mostly observational; touching every mushroom, fern or stone must not create a reward loop.
- [x] Review whether the current collection needs separate “Flowers” and “Garden Moments” sections (Ö24). Reuse existing discovery IDs and preserve old saves.
- [x] Do not add date-stamped memory cards (Ö25) until time-zone, clock changes, save migration and backup semantics are specified.
**Exit:** the collection remains small, revisitable and emotionally meaningful; it does not become a catalogue of every animation.

### G7. Refine weather, time and restrained ambient life
Related proposals: Ö19, Ö20, Ö26 and Ö27; existing issue #144/#149/#141.

- [x] Verify the current four weather states (sunny, cloudy, rainy, foggy) and existing time-of-day events before proposing new effects (Ö20).
- [x] Audit morning birds, daytime pollinators, evening fireflies and cat reactions. Add only gaps that are confirmed in current main (Ö19).
- [x] Define a small set of material/action micro-sounds only where existing SFX leave a meaningful gap (Ö27).
- [ ] If procedural Web Audio is still desired after device review (Ö26), start with short, sparse effects, default off, separate ambient/SFX controls and explicit iOS Safari/background/power testing.
- [x] Keep ambient visitors bounded and atmosphere-first. No capture, feeding, collection grind or time-limited rewards.
- [x] Do not add automatic seasons. Seasonal tint/simulation (Ö21) remains deferred until the owner explicitly chooses a scope.
**Exit:** weather and time create coherent, calm atmosphere; sound never blocks play, drains battery or surprises a muted player.

### G8. Make action feedback and touch UI coherent
Related proposals: Ö3, Ö4 and Ö28, plus the action-feedback standard in CORE_GAMEPLAY_DESIGN.md.

- [x] Audit prepare, plant, water, harvest, place, move, remove, discovery and contextual-object actions against the same feedback checklist.
- [x] Confirm which watering feedback already exists after PR #158. Add only a short visual ring/dew response if a real gap remains (Ö3); do not duplicate soil lifecycle logic.
- [ ] Review “Shop” versus “Place” wording and the contextual action model on actual phone/tablet screens (Ö28).
- [x] Preserve the existing toolbar until a tested contextual alternative is demonstrably clearer.
- [x] Keep the garden visible, reduce generic toast dependence and avoid extra taps for frequent actions.
- [~] Verify touch target size, safe areas, readable contrast and reduced-motion behavior.
**Exit:** players can tell what changed from the world and the interface without obstructive overlays or ambiguous controls.

### G9. Personal gift moments and owner-only details
Related proposals: Ö10 and Ö35, with updated owner-directed content constraints from #156.

- [x] Consider a one-time, restrained meadow-opening moment (Ö10). Its visual leaf/sprite treatment stays in the final art phase.
- [ ] Consider a short envelope-opening transition only if it does not delay or obscure reading the letter (Ö35).
- [~] Owner-authored welcome and meadow letters are bundled in a dedicated content module, read-only and consistent across devices. The meadow note is inaccessible through gameplay UI before six unique discoveries. Do not add real content until the owner provides it; preserve old saves and local drafts without letting them override canonical content (#156).
- [x] Empty optional personal content remains invisible; no placeholder that implies the recipient is missing a task.
**Exit:** personal moments feel intentional, letters are read-only and identical on fresh/offline devices; the meadow surprise is preserved. Public source visibility of owner-supplied bundled content is accepted by the owner.

### FINAL. Visual and optional polish, only after gameplay acceptance
Related proposals: Ö6, Ö10 visual treatment, Ö21, Ö31, Ö32, Ö34 and Ö36.

- [ ] Revisit terrain/autotile and natural bed borders (Ö6) against the final approved map.
- [ ] Produce the meadow-opening visual treatment (Ö10) only after the interaction itself is accepted.
- [ ] Decide separately whether a single optional seasonal tint is worth the scope (Ö21); no automatic seasonal simulation by default.
- [ ] Add a bounded procedural particle pool (Ö31) only if it materially improves feedback and passes reduced-motion/performance tests.
- [ ] Add growth/placement settling animation and optional haptics (Ö32) only after device testing.
- [ ] Consider a tiny curated set of decoration variants (Ö34), not a large catalogue or economy expansion.
- [ ] Consider an on-device PNG postcard (Ö36) only if it can be generated locally and never includes the private letter.
**Exit:** visual polish supports already validated mechanics. No art task may force a new save format, map expansion or touch redesign.

## 12. Cross-phase dependencies and implementation order

1. **G0 evidence → G1 pond interaction:** verify actual tap geometry and screen composition before implementing the ripple.
2. **G1 + G2 → G3/G4:** flower placement, cozy corners, cat destinations and object reactions depend on stable spatial rules.
3. **G2 + G4 → G5:** projects can only be recognized reliably after placement and object semantics are stable.
4. **G3/G4 → G6/G7:** flower-linked visitors and discoveries depend on species identities and existing ambient behavior.
5. **All gameplay phases → G8/G9 → FINAL:** interaction feedback and private gift moments must be tested before production artwork.
6. **Any persistent-state proposal:** design migration → legacy save tests → JSON export/import round trip → rollback plan → implementation. No exceptions.

### Existing work mapping (avoid duplicate issues)

| Proposal area | Existing tracking / source of truth | Roadmap treatment |
|---|---|---|
| Soil lifecycle and watering | #146 / PR #158 | Preserve completed behavior; only verify missing feedback. |
| Placement, move, undo, occupancy | #143, #150, #152, PR #160 | See #208 for bounded editing and replay tests. |
| Cat/object reactions | #148, #149, PR #164 | Verify exact current-main behavior; add only demonstrated gaps. |
| Ambient discoveries | #141, #142 | Keep bounded; do not create duplicate discovery systems. |
| Seasons and weather | #144 | Four weather states are current baseline; seasons remain owner-decision/deferred. |
| First opening and mailbox | #140 / PR #194 | Preserve current flow; only fix device-proven discoverability gaps. |
| Letter content and handoff | #156 | Canonical read-only content; gated meadow surprise; no unrelated private data. |
| 2.5D rendering | #187 | Logical map/occupancy stays 2D; final art remains deferred. |

### Delivery rules

- Each phase is split into small, independently testable PRs. No “all gameplay features” mega-PR.
- Every implementation issue must state: player-facing behavior, current baseline, exact scope, non-goals, save impact, test plan and device acceptance.
- Do not create new issues until existing issues/PRs are checked for overlap.
- No persistent state without reviewed migration and backup/import compatibility.
- CI, automated browser tests, manual browser review and physical phone/tablet acceptance are separate evidence levels.
- Final art, terrain/autotile, custom sprites and animation polish remain last.
- The private-gift rule above all roadmap phases is permanent unless the creator explicitly changes it.

## Permanent non-negotiable rule: private personal gift, never a public release

Little Garden is being made solely as a personal New Year gift for the creator's girlfriend. **It is not a public-release game, and it must never be turned into one.** This is a foundational constraint, not a temporary launch strategy or a decision to revisit during polish.

- The intended experience is for its creator and its one intended recipient. Optimize for their personal, intimate, memorable garden, not a market or general audience.
- Do not plan or build a public launch, public beta, public distribution campaign, marketing, monetization, storefront release, broad user acquisition, audience growth, or public-release readiness.
- Do not add features solely for marketability, broad-market appeal, analytics/telemetry, account systems, server scale, moderation, or support of a public player base.
- Do not turn the gift into a public product. The owner explicitly accepts public-source visibility of the two bundled letters (Dec 27); unrelated personal data and secrets remain private. This does not authorize public distribution.
- Phone/tablet compatibility, PWA installation, offline behavior, reliability, accessibility and QA exist to make this private gift work beautifully for its creator and recipient. They are not steps toward a public launch.
- A public Git repository or a technically installable build does not change the game's private purpose and must never be interpreted as permission or intent to publicly release the game.
- If any older roadmap item, design proposal, issue, checklist or implementation suggestion implies a public product, treat it as out of scope and subordinate to this rule.

This rule may change only if the creator explicitly and directly changes it. Do not infer such a change from technical readiness, repository visibility, a PWA build, or a passing release checklist.
