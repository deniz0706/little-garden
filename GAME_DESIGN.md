# Little Garden Game Design Specification

Status legend: **Decided** = explicitly agreed; **Proposed** = implementation detail to validate; **Open** = requires a later decision. This document records the current design, not a claim that every feature is implemented.

## 1. Experience

Little Garden is a quiet, personal, cozy garden game gifted to the user's girlfriend. The player tends a small garden, discovers flowers, decorates it and spends time with a roaming cat. It is a game world, not a diary, photo archive or website.

- Platform: installable PWA, primarily phone portrait; tablet should also work.
- Session style: short visits are satisfying, but no daily obligation.
- Tone: calm, intimate, natural, warm and gently playful.
- No failure state for absence. The garden waits for the player.

## 2. First launch and first few minutes

1. App opens directly into the garden after the welcome flow.
2. The fluffy cream-white cat is introduced.
3. Player is asked to name the cat; no default permanent name is imposed.
4. A brief interaction hint explains tap/drag/tools without a long tutorial.
5. Mailbox is visible near the cottage but the letter remains a discoverable interaction.
6. No account, permissions or personal data collection is required.
7. First visit should gently point toward one useful action (for example preparing the first plot) without a long tutorial or blocking overlay.
8. Interaction hints for tap, camera movement and tools are brief, dismissible and do not replay on every visit.
9. The mailbox is visible as a discoverable world object but does not interrupt the opening flow.

## 3. Garden map

**Decided:** one medium-sized Home Garden for the gift scope. The map should feel composed, not sprawling.

- Center: cottage with door/veranda and nearby mailbox.
- West: pond with natural bank, reeds and small water details.
- East: flower beds and room for pots/decorations.
- South: entrance and winding path that visually leads into the garden.
- North: a gate/edge hinting at a future meadow area.
- Around the garden: trees, shrubs, grass, small stones and natural transitions.

Camera: fixed isometric angle, pan and zoom; no camera rotation in current gift scope. The approved presentation is whole-world 2.5D / pseudo-3D built with 2D layers, geometry, shading, directional views and depth-aware occlusion. Logical ground tile target is 64x32 (2:1 diamond), with art rendered at higher resolution. The scene remains logically 2D for world coordinates, occupancy, planting, pathfinding, hit testing and persistence. Exact camera scale and tile dimensions are implementation values to tune against the shared 2.5D contract in Issue #187.

The existing garden gate opens after six unique flower discoveries and reveals a small meadow corner with three additional planting beds. This is a lightweight extension of the single Home Garden, not a separate large region; it is earned through collection, never bought with Yaprak.

## 4. Garden plots and soil lifecycle

**Decided direction:** gardening is limited to explicit prepared beds, not arbitrary world cells. The Home Garden has its defined initial beds; the existing six-flower discovery opens exactly three additional meadow beds.

Plot lifecycle:
1. Empty valid bed.
2. Prepared soil.
3. Seeded plant.
4. Growing plant (five elapsed-time stages).
5. Bloom/harvest-ready.
6. Harvested bed, reusable for the next planting.

- Only valid bed cells accept hoe, seed, water and harvest actions.
- Paths, pond, structures, mailbox access, reserved interaction zones and decorations are not plantable.
- Empty prepared soil can be reset/cleared. A reset action must never remove a growing plant accidentally.
- Harvest returns the bed to its defined reusable state.
- Existing planted plots must survive any world-rule/save migration.
- Hand watering and rain share one bounded growth-support rule. No stacking exploit, repeated mandatory watering or moisture meter.
- The player should be able to tell whether watering support has already been applied.
- Plants never die, rot, disappear or lose progress because the player was absent.

The exact cell map and tool affordances are implementation details tracked in #145 and #146. Terrain tile art/autotiling remains deferred to the final visual phase. The 2.5D depth/anchor/occlusion architecture is a separate technical foundation and is tracked in #187.

## 5. Seasons, clock and weather

- Season simulation is undecided and deferred. Do not implement an automatic calendar, seasonal state or season-specific gameplay until the owner explicitly chooses a scope.
- Weather preference: random, from sunny, cloudy, rainy and foggy.
- Weather should feel atmospheric and natural, not like a frequent gameplay penalty.
- Day/night uses the device's real local clock, not accelerated game time.
- Periods: morning 06:00–11:59; afternoon 12:00–16:59; evening 17:00–20:59; night 21:00–05:59.
- Visual changes include sky/ambient tint, lighting, small particles and appropriate ambience.
- Rain may water exposed plants. This is a gentle convenience, not a requirement.
- The garden's elapsed growth is calculated from timestamps when the app resumes; do not rely on guaranteed background execution.

Season scope remains undecided. Complete the existing local-time and weather behavior only; do not introduce a spring default or seasonal simulation without an explicit decision.

## 6. Flowers and growth

Initial species and target base growth durations:

| Flower | Visual identity | Target base duration |
|---|---|---:|
| Pink tulip | Single elegant pink bloom | 4 hours |
| White daisy | White petals, warm yellow center | 6 hours |
| Purple lavender | Slim purple flower spikes | 8 hours |
| Pink rose | Layered pink bloom | 12 hours |
| Pink peony | Full, soft pink petals | 18 hours |
| Blue hydrangea | Clustered muted blue blossoms | 24 hours |

Each species has five stages: seed, sprout, young plant, bud and bloom. Growth is elapsed-time based and continues while the app is closed.

- Watering gives a modest growth bonus; target 10–15% faster, subject to balancing.
- Rain may count as watering for exposed beds.
- Plants never die, rot, droop, disappear or lose progress because the player was absent.
- Harvest is available at bloom stage.
- The exact timing curve between the five stages is an implementation choice; all stages must be visually distinguishable at phone scale.
- Do not let watering stack without limit or create a repetitive chore.

## 7. Cat companion

**Decided appearance:** fluffy cream-white long-haired cat, soft warm shadows, pink nose and inner ears, gentle eyes. The girlfriend names the cat on first launch.

The cat is an independent world character, not a player avatar and not a static decoration.

Required behavior:
- Idle/breathing and subtle tail motion.
- Calm wandering between valid garden spots.
- Sit and sleep.
- React to taps and approach a selected location.
- Occasionally notice/chase butterflies or inspect a nearby object.
- Prefer cozy locations such as sunny spots, veranda or cottage door.
- Interact with selected cat bed/toys after those props exist.

No hunger, illness, death, compulsory feeding or punishment for leaving the app closed. Cat position/state is persisted safely; if a saved position becomes invalid, place it at a safe home position.

Exact behavior probabilities and animation frame rates are tuning details, not fixed design promises.

Cat affection: **Implemented prototype behavior**. Tapping the cat directly triggers a brief heart/purr response and increments a persistent pet count. This is a gentle interaction counter, not a care meter and has no penalties.

## 8. Gameplay loop

1. Select a soil plot and prepare it.
2. Choose a seed and plant.
3. Water now or let rain help.
4. Leave and return later; elapsed growth is calculated from timestamps.
5. See the plant progress through stages.
6. Harvest a bloom.
7. Receive Yaprak and a first-discovery/collection record where applicable.
8. Spend currency on seeds, pots and decorations.
9. Arrange the garden and discover future area unlocks.

The loop must be understandable without a long tutorial. Avoid menus that make a simple action take many taps.

## 9. Economy and collection

Single currency: **Yaprak**.

Potential earn sources:
- First-time discovery of a flower species.
- Harvests, with sensible limits to prevent farming exploits.
- One-time collection milestone bonuses: +2 Yaprak at 1 unique species, +8 at 3 and +16 at 6. Reward IDs persist in local saves/backups so they cannot be claimed twice.
- Cat and world discoveries.

Potential spend sources:
- Seeds.
- Pots and planters.
- Benches, lamps and garden decorations.
- Cat bed and toys.

No premium currency, real-money purchase, energy meter or daily streak system in current gift scope. Area unlocks come from collection/discovery, not currency. Exact prices and rewards remain balancing values to test in play.

Collection book should show the six flower species and only selected meaningful garden/cat/world discoveries. It is a compact game collection, not a memory archive. Not every ambient visitor or animation needs a collectible entry. Discovered entries should be revisitable, and any associated reward must be one-time and persisted against duplicate claims. Harvested flowers feed this collection and the Yaprak loop by default; do not add bouquet crafting, flower selling or another currency in this project scope.

## 10. Decoration

Player can place selected decorations in valid garden positions. Decorations should:
- Snap to sensible ground anchors/grid positions.
- Avoid blocking paths, flower plots, mailbox or essential interactions.
- Persist after reload.
- Be movable or removable without losing the item.
- Render in correct isometric draw order.

Prototype currently includes a free starter pot, a bench, a lantern and stepping stone. Items are bought with Yaprak, placed on available grid cells and returned to inventory when removed. This is a functional first pass; final art is deferred. Placement preview, collision/validity feedback and isometric depth sorting still need gameplay-quality validation. Exact prices are balancing values.

## 11. Letter and mailbox

Mailbox sits near the cottage. Tapping it opens a short paper/letter reveal and allows rereading.

Important content rule: the letter is a personal gift message. The actual owner-authored wording is not part of this public specification. A local-only editor stores the message in browser localStorage under a private key; it is deliberately excluded from game saves and JSON backups. The owner enters the final wording on the target device. Do not commit private text to the public repository. The `{kedi}` token is replaced with the chosen cat name.

## 12. Ambient garden life

The garden may occasionally host small, non-demanding moments such as birds near the pond, pollinators visiting flowers or fireflies in the evening. These are planned additions, not implemented promises. They must be infrequent, lightweight, non-blocking and never require the player to respond. The cat may notice selected visitors or points of interest. Only a few meaningful first-time moments enter the collection; ordinary animations do not. Weather/time can influence these moments, but core gardening remains available regardless of weather or visit time. Keep the active build procedural until the final visual phase.

## 13. Audio and interface

- App-like full-screen presentation, not a conventional website layout.
- Calm, minimal interface that leaves the garden as the focus.
- Clear tool feedback and readable status.
- Optional short sound effects are implemented as original Web Audio tones; sound is off by default, can be toggled, and never plays before an explicit user gesture.
- Background music remains a separate optional art/audio deliverable. Do not autoplay or synthesize a looping substitute.
- Touch interactions must work without hover.
- Reduced-motion and readable contrast are desirable comfort and accessibility polish.

## 14. Explicit non-goals

No real 3D engine/WebGL/Three.js migration, physics simulation or camera rotation. Whole-world pseudo-3D / 2.5D Canvas rendering is approved and tracked in #187. Multiplayer, accounts, cloud save, social feed, public sharing, competitive ranking, real-money purchases, daily chores, pet survival simulation and plant death remain out of scope.

## 15. Revised gameplay direction (Dec 25, 2026)

The authoritative product direction is now recorded in [GAME_VISION.md](GAME_VISION.md), [CORE_GAMEPLAY_DESIGN.md](CORE_GAMEPLAY_DESIGN.md) and [WORLD_INTERACTION_DESIGN.md](WORLD_INTERACTION_DESIGN.md). These documents supersede earlier descriptions wherever they conflict with the revised target below. Existing implementation facts remain facts; proposed mechanics are not to be described as implemented.

### Core identity
**A little garden, entirely yours.** Little Garden is a compact, deeply designed personal garden. The goal is not to expand the map or inflate the content catalogue. The goal is to make garden creation, growing and spending time in the garden form one coherent experience.

### Three gameplay pillars
1. Create the garden through meaningful planting layouts, beds, paths and selected decorations.
2. Grow a small set of distinctive flowers with understandable, gentle differences and optional combinations.
3. Live in the garden through a few high-quality interactions with the pond, cat, cottage and surroundings.

### New quality standard
A feature must offer a comprehensible action, at least one meaningful choice, a visible world response, persistence where state changes, and a reason to connect with another garden system. Repeated generic toasts, counters or decorative additions alone are insufficient.

### Scope guardrails
- Keep one compact Home Garden and its small meadow extension. Do not add large regions.
- Keep six initial flower species as the depth target; do not solve shallow gameplay by adding many species.
- Keep Yaprak as the only currency.
- No plant death, absence penalty, compulsory watering, cat care meters, daily streaks, grind, bouquet/crafting/flower-selling, task spam or giant quest systems.
- Birds and insects remain atmosphere-first.
- The 12 main beds and three meadow beds require a composition/value review before any deletion or migration.
- Preserve phone/tablet touch, local/offline operation, IndexedDB saves, legacy migration and JSON backup compatibility.
- Final art, terrain/autotile assets and animation polish remain deferred until gameplay and gift acceptance are complete.

### Status discipline
The new design documents distinguish current baseline, proposed direction and open decisions. Do not implement a proposal simply because it appears in a design document. Review dependencies, map/occupancy behavior and persistence impact first.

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
