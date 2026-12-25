# Little Garden: Design-to-Code Audit

**Audit date:** 25 Dec 2026  
**Code baseline:** `main`, inspected through the current `app.js` and `TECHNICAL_DESIGN.md` sources.  
**Purpose:** Complete the first static-code portion of G0 before selecting a gameplay implementation slice.  
**Status:** Static source audit only. This is not a screenshot review, physical-device test, or claim that every existing behavior is accepted.

## 1. Executive result

The current build already contains more of the research report's proposed foundation than a feature-by-feature reading suggests:

- A compact 15×15 isometric logical map and fixed 12+3 planting-bed coordinates.
- A shared tile classifier used by decoration placement and cat movement.
- A procedural pond, bridge, paths, cottage, mailbox, garden arch, trees and ambient objects.
- A shared world-render queue with ground anchors and split front/rear rendering for tall objects.
- Existing cat roaming, petting, flower visits, weather shelter, decoration interactions and ambient visitor reactions.
- Four daily weather states, local-time ambience and a bounded ambient-event selector.
- IndexedDB schema v2 with a localStorage fallback, sanitized save loading and legacy snapshot compatibility.

Therefore the next step is not to rebuild these systems. It is to close specific interaction and spatial gaps while protecting the working baseline.

## 2. Logical map and spatial footprint

### Map contract observed in code

| Property | Current value / representation |
|---|---|
| Logical dimensions | 15 × 15 tiles |
| Isometric tile size | 76 × 38 px before camera zoom |
| Projection | `iso(x,y) = ((x-y)×TILE_W/2, (x+y)×TILE_H/2)` |
| Home planting beds | 12 fixed cells |
| Meadow planting beds | 3 fixed cells |
| Camera | pan + pinch zoom, zoom clamped to 0.65–1.5 |
| Rendering | procedural Canvas 2D; shared depth queue for world props |

### Planting cells

Home beds:
`(5,10) (6,10) (7,10) (8,10)`  
`(5,11) (6,11) (7,11) (8,11)`  
`(5,12) (6,12) (7,12) (8,12)`

Meadow beds:
`(6,3) (7,3) (8,3)`

The meadow cells become plantable after six distinct flower species have been discovered. This is already a core progression rule and must not be changed as part of a visual/layout adjustment.

### Existing reserved and special regions

The current code represents reserved decoration areas as nine rectangular coordinate ranges. The classifier also gives precedence to planting beds, the locked meadow, path cells, pond water, structure cells, interaction hotspots, reserved structure regions, existing plots and decorations.

Important current classifications include:

- Bridge/path access: `(4,7)`.
- Horizontal path: `x=5…9, y=9`.
- Pond/water footprint: `x=2…5, y=6…9`, except cells classified earlier as path or planting bed.
- Cottage/structure footprint: `x=6…10, y=4…6`.
- Mailbox/cottage/meadow interaction hotspots are encoded as explicit coordinate exceptions.
- Decoration placement accepts only cells classified as `open`.

**Finding:** spatial rules exist and are shared in important places, but the map is still encoded procedurally across constants, coordinate checks and drawing calls rather than one declarative map definition. This is manageable at the current scale, but every proposed map change must check all of those sources together.

## 3. Pond and access audit

The pond is currently drawn procedurally around world coordinate `(3.5, 7.3)`. Its visible water shape is an ellipse, while logical water blocking is a rectangular tile region. A bridge is drawn near `(4.45, 7.35)`; the logical path exception is `(4,7)`. A second path crosses `y=9` from `x=5` through `x=9`.

What this means:

- The pond already has a visible landmark and a logical blocked-water region.
- There is a narrow, explicit bridge/path passage through the water region.
- The water silhouette and logical collision footprint are different representations and must be reviewed together.
- The current code does not establish a dedicated pond-side interaction destination or a water-tap ripple interaction in the inspected tap handler.
- A future ripple can be runtime-only and does not inherently require a save migration, but it must not steal taps intended for the bridge, cat, mailbox or camera gestures.

**Not yet verified:** the pond's visual composition at actual phone/tablet viewport sizes, tap target comfort after pan/zoom, and whether the current shoreline reads naturally in installed-device use. Those require screenshots/device review.

## 4. Occupancy, placement and cat navigation

### Shared classifier

`classifyWorldTile(x,y)` is the current source used by both decoration placement and cat walkability. `canPlaceDecorationAt` permits only `open` cells and rejects occupied decoration cells. The cat's walkability rules allow path, open, planting-bed and plot cells, reject water/reserved/out-of-bounds cells, and apply explicit exceptions for selected structure/hotspot and cat-usable decorations.

The cat uses four-direction breadth-first search on rounded logical tile coordinates. If the requested target is blocked, it can choose the nearest reachable valid cell rather than blindly walking into an obstacle.

### Risks to preserve and test

1. **Classification precedence matters.** A cell can match multiple geometric descriptions. Reordering checks can silently change whether it is water, path, bed, structure or hotspot.
2. **Rendered footprint is not occupancy.** Tall objects and decorative shapes extend beyond their ground tile. Hit testing and walkability must continue to use logical ground anchors, not visual bounds.
3. **Cat target exceptions are intentional.** The cat may use selected interaction objects, but ordinary decorations remain blocking.
4. **Placement and committed state must stay identical.** Preview, move, cancellation, refund and final placement should continue using the same validator.
5. **Map edits can affect old saves.** Existing saved plot coordinates must not be discarded just because a future layout proposal would prefer different cells.

## 5. Current interaction and ambient foundations

Observed in the current source:

- Cat petting and first-purr discovery.
- Cat visits planted flowers and selected cat-action decorations.
- Cat rainy shelter behavior and sunny resting behavior.
- Cat reactions to pond birds, a daytime pollinator and evening fireflies are represented in the current runtime logic.
- Ambient selector has time windows for morning birds, daytime pollinator and evening/night fireflies; rainy weather suppresses those moments.
- Four weather values exist: sunny, cloudy, rainy and foggy.
- Rain can water planted flowers.
- Day/night, cloud, fog and rain are represented by procedural overlays/effects.
- Reduced-motion changes ambient animation behavior.
- The weather/time event selection has automated matrix coverage recorded in existing QA work; this does not replace physical-device acceptance.

This overlaps substantially with Ö9, Ö12–Ö20 and existing issues #141, #148 and #149. Do not open duplicate feature work for behavior already present. Issue #148 remains the natural home for the remaining cat behavior audit; #149 owns the weather/time event matrix; #141 owns ambient moments. Closed issue/PR work must still be checked against the current main branch before claiming device acceptance.

## 6. Persistence and migration boundary

Observed persistence contract:

- IndexedDB database: `little-garden`.
- IndexedDB version: `2`.
- Object store: `state`.
- Current record key: `current`.
- Snapshot schema version: `2`.
- localStorage fallback key: `little-garden-save-v1`.
- Snapshot includes plots, Yaprak balance, cat state/name, letter-opened flag, seed inventory/selection, discovered flowers, claimed milestones, decoration inventory/placements and world discoveries.
- Save loading validates snapshot shape, sanitizes plot coordinates and plant data, bounds inventory values, filters flower/discovery IDs and restores the newest valid IndexedDB/localStorage snapshot.
- The letter body is not part of the save snapshot; only `letterOpened` is stored. The private letter content must remain local-only and must never be copied into repository files, logs or backups.

### Important compatibility observation

The inspected save sanitizer checks plot coordinates against map bounds and validates plot shape, but does not appear to re-run the current plantable-cell classifier for each saved plot. Decoration restore validates bounds and decoration type, but the visible code does not re-run the full placement validator against every restored decoration.

This is **not an instruction to rewrite or silently “clean up” existing saves**. It is a compatibility risk to account for before any map/occupancy migration. Existing player placements and legacy backups must be preserved or migrated explicitly, with round-trip tests and a rollback strategy.

No new persistent state should be added for the first low-risk interaction slice unless the design proves it necessary.

## 7. Design-to-code gap table

| Research/design direction | Current evidence | Gap / next action |
|---|---|---|
| Compact, connected garden | 15×15 map, fixed landmarks and 12+3 beds exist | Review actual screenshots and sightlines before moving any coordinates |
| Pond as a destination | Procedural water and bridge exist | No dedicated pond interaction destination or tap ripple confirmed in inspected handler |
| Coherent access and occupancy | Shared classifier, decoration validator and cat BFS exist | Add regression coverage before changing any tile classification |
| Cat as garden companion | Several object/weather/visitor behaviors exist | Continue remaining behavior audit in #148; do not duplicate implemented reactions |
| Weather/time ambience | Four weather states and ambient selector exist | Verify full event matrix and resume behavior in #149; no season simulation without explicit approval |
| Meaningful discoveries | Flower and world-discovery IDs are present | Keep discovery list bounded; no new ambient-animation collectibles |
| Flower identity / microclimate | Six species and different growth durations exist | No evidence yet of soft location/adjacency preferences; design separately before implementation |
| Self-directed garden projects | Design proposal only | No current project detector or project state identified; defer until spatial rules and core interactions are validated |
| Persistent layout redesign | Existing save schema v2 | Requires explicit migration and old-backup compatibility; no layout rewrite now |
| Final art / terrain tiles | Procedural baseline | Remains deferred to final phase |

## 8. Recommended first implementation slice

**Candidate: one pond-water tap ripple, with no persistent state.**

Why this is the safest first vertical slice:

- It directly addresses the pond's missing interaction without expanding the map.
- It can use the existing procedural Canvas baseline.
- A short-lived ripple can live only in runtime state and disappear naturally; no IndexedDB schema or JSON backup change is needed.
- It creates a clear immediate response to a player action and can be tested deterministically.
- It does not require fish, reeds, new currency, collection rewards, care loops or final artwork.

Before coding, the implementation must define and test:
1. A screen-space hit region derived from the pond's world anchor and camera transform.
2. Tap precedence so mailbox, cat, bridge/path and camera gestures keep working.
3. A small bounded ripple pool with a hard cap and automatic expiry.
4. Reduced-motion behavior (static or no expanding animation).
5. No persistent fields, rewards, discoveries or sound requirement.
6. Automated tests for tap hit/miss, pan/pinch cancellation, zoom/pan alignment, reduced motion and no save-snapshot change.
7. Phone/tablet manual acceptance remains a separate later step.

This is a candidate for the first implementation PR, not a claim that it has been implemented or approved as final behavior.

## 9. Work deliberately not started

- No map coordinate or bed footprint changes.
- No removal of the 12 home beds or three meadow beds.
- No save schema or migration changes.
- No cat care, new economy, new collection reward or time-gated content.
- No seasonal simulation.
- No final sprites, terrain/autotile, production art or animation polish.
- No public-release planning; Little Garden remains a private personal gift for its one intended recipient.

## 10. Remaining G0 evidence

- [ ] Capture and inspect current garden screenshots at phone and tablet viewports.
- [ ] Verify camera bounds and touch target sizes after pan/zoom on actual devices.
- [ ] Compare the 12+3 bed footprint against the visible composition and reachable routes.
- [x] Run the full 54-step validation suite on the documentation-only PR branch based on current `main`; no application code differs from the base: [run #51819686057](https://github.com/deniz0706/little-garden/actions/runs/51819686057).
- [x] Confirm current PR merge state: #158/#160/#164/#191/#192/#194/#195/#198/#200/#201/#203 are merged. #204 is the current documentation PR and is not yet merged.
- [ ] Capture and inspect the deployed garden on the intended physical phone and tablet at normal and zoomed camera positions.
- [ ] Compare the visible 12+3 beds, pond shoreline, paths, cottage/mailbox access and interaction hotspots against those device screenshots.
- [ ] Record physical touch, pan/pinch, target-size and camera-bound observations for the same deployed build.
- [ ] Only after the physical composition review, close G0 and select the first vertical slice.

**Conclusion:** The codebase already has meaningful map, occupancy, cat, weather, ambient and persistence foundations. The clearest low-risk gameplay gap is the pond's missing direct water response. Keep the first implementation runtime-only and isolated; do not bundle it with a map redesign or save migration.


## 11. G0 evidence refresh (25 Dec 2026)

The following repository-side checks are now confirmed:
- Full 54-step Little Garden Validation passed on PR #204 head `1b4abd873cca9f5d885eb55b36dc98e42fe9caab`, which is based on current `main` and changes documentation only: [run #51819686057](https://github.com/deniz0706/little-garden/actions/runs/51819686057).
- The production Pages deployment for current `main` commit `80826e555330f034c3b390ccd582c879f96c9bd0` succeeded: [run #51817228234](https://github.com/deniz0706/little-garden/actions/runs/51817228234).
- Current implementation PR states were checked directly: #158, #160, #164, #191, #192, #194, #195, #198, #200, #201 and #203 are merged. No stale draft implementation PR is being treated as current work.

**G0 remains open.** Repository inspection cannot substitute for the intended phone/tablet screenshots or actual touch observations. The remaining evidence must come from the installed/deployed build on the physical devices; do not mark map composition, camera limits or target sizes accepted from desktop/browser emulation.


## 12. Latest exact-head CI result (25 Dec 2026)

- [x] Run #51818766711 completed successfully on PR #204 head `1b4abd873cca9f5d885eb55b36dc98e42fe9caab`.
- [x] All 54 workflow steps passed; zero failed steps.
- [x] The PR branch is 10 commits ahead and 0 behind current `main`; the diff is documentation-only (eight documentation files, no application code).
- [ ] Physical phone/tablet composition and touch acceptance remain unverified. Passing CI does not close G0.
