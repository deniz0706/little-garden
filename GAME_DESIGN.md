# Little Garden Game Design Specification

Status legend: **Decided** = explicitly agreed; **Proposed** = implementation detail to validate; **Open** = requires a later decision. This document records the current design, not a claim that every feature is implemented.

## 1. Experience

Little Garden is a quiet, personal, cozy garden game gifted to the user's girlfriend. The player tends a small garden, discovers flowers, decorates it and spends time with a roaming cat. It is a game world, not a diary, photo archive or website.

- Platform: installable PWA, primarily phone portrait; tablet should also work.
- Session style: short visits are satisfying, but no daily obligation.
- Tone: calm, intimate, natural, warm and gently playful.
- No failure state for absence. The garden waits for the player.

## 2. First launch

1. App opens directly into the garden after the welcome flow.
2. The fluffy cream-white cat is introduced.
3. Player is asked to name the cat; no default permanent name is imposed.
4. A brief interaction hint explains tap/drag/tools without a long tutorial.
5. Mailbox is visible near the cottage but the letter remains a discoverable interaction.
6. No account, permissions or personal data collection is required.

## 3. Garden map

**Decided:** one medium-sized Home Garden for the first release. The map should feel composed, not sprawling.

- Center: cottage with door/veranda and nearby mailbox.
- West: pond with natural bank, reeds and small water details.
- East: flower beds and room for pots/decorations.
- South: entrance and winding path that visually leads into the garden.
- North: a gate/edge hinting at a future meadow area.
- Around the garden: trees, shrubs, grass, small stones and natural transitions.

Camera: fixed 2D isometric angle, pan and zoom; no rotation in MVP. Logical ground tile target is 64x32 (2:1 diamond), with art rendered at higher resolution. Exact camera scale and tile dimensions are implementation values to tune after asset integration.

The existing garden gate opens after six unique flower discoveries and reveals a small meadow corner with three additional planting beds. This is a lightweight extension of the single Home Garden, not a separate large region; it is earned through collection, never bought with Yaprak.

### Plantable ground contract

- The Home Garden has exactly twelve designated planting cells: world-grid coordinates x=5–8 and y=10–12 (a 4×3 group just beyond the garden arch).
- No other empty map cell can be newly hoed or planted.
- The meadow adds exactly three cells at (6,3), (7,3) and (8,3), available only after six unique flower species are discovered.
- Designated planting cells are reserved for gardening and cannot be occupied by decorations, even while empty.
- Existing saved plots outside these designated cells are grandfathered for their current lifecycle. A planted legacy flower remains waterable and harvestable; prepared legacy soil may be planted once. After harvest removes that plot record, the cell is no longer plantable.
- This rule is logical gameplay validation only. It does not authorize new bed artwork, terrain tiles, transitions or autotiling; all visual production remains deferred.

### Soil lifecycle and watering

- Natural bed: no plot record. A designated bed can be prepared with the hoe.
- Prepared soil: stored as an empty tilled plot. Repeated hoe taps are harmless and explain that the bed is already ready.
- Planted: a seed consumes one inventory item and records its planting timestamp.
- Growing / harvest-ready: readiness is derived from elapsed time; the player can inspect progress and watering status by tapping the plot.
- Harvest: a designated bed returns to prepared soil, so it can be replanted without hoeing again. A grandfathered legacy plot outside the designated set is removed after harvest and cannot be reopened.
- Reset: the Select tool clears only an empty prepared plot. It cannot remove a growing or harvest-ready flower. The bed returns to natural ground.
- Watering: the first successful hand-watering or rain event consumes the same single wateredAt benefit. It cannot stack. The growth bonus applies only to time after the watering timestamp.
- The compact plot status explains growth, whether the one-time watering support has been used, and that rain does not grant a second bonus. Watering is optional; no moisture meter or attendance requirement exists.
- These rules reuse existing plot fields and timestamps. No new persistent field or IndexedDB version migration is introduced.

## 4. Seasons, clock and weather

- Starting season: spring.
- Weather preference: random, from sunny, cloudy, rainy and foggy.
- Weather should feel atmospheric and natural, not like a frequent gameplay penalty.
- Day/night uses the device's real local clock, not accelerated game time.
- Periods: morning 06:00–11:59; afternoon 12:00–16:59; evening 17:00–20:59; night 21:00–05:59.
- Visual changes include sky/ambient tint, lighting, small particles and appropriate ambience.
- Rain may water exposed plants. This is a gentle convenience, not a requirement.
- The garden's elapsed growth is calculated from timestamps when the app resumes; do not rely on guaranteed background execution.

Open for later releases: seasonal calendar duration and whether the world changes season automatically. Spring is the launch season; do not invent a complex year simulation for MVP.

## 5. Flowers and growth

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
- Neglect may cause mild drooping, but plants never die or permanently disappear.
- Watering/care restores appearance.
- Harvest is available at bloom stage.
- The exact timing curve between the five stages is an implementation choice; all stages must be visually distinguishable at phone scale.
- Do not let watering stack without limit or create a repetitive chore.

## 6. Cat companion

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

## 7. Gameplay loop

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

## 8. Economy and collection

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

No premium currency, real-money purchase, energy meter or daily streak system in MVP. Area unlocks come from collection/discovery, not currency. Exact prices and rewards remain balancing values to test in play.

Collection book should show discovered flower species and meaningful garden/cat discoveries. It is a compact game collection, not a memory archive.

## 9. Decoration

Player can place selected decorations in valid garden positions. Decorations should:
- Snap to sensible ground anchors/grid positions.
- Avoid blocking paths, flower plots, mailbox or essential interactions.
- Persist after reload.
- Be movable or removable without losing the item.
- Render in correct isometric draw order.

Prototype currently includes a free starter pot, a bench, a lantern and stepping stone. Items are bought with Yaprak, placed on available grid cells and returned to inventory when removed. This is a functional first pass; final art, collision regions, visual preview and isometric depth sorting still require polish. Exact prices are balancing values.

## 10. Letter and mailbox

Mailbox sits near the cottage. Tapping it opens a short paper/letter reveal and allows rereading.

Important content rule: the letter is a personal gift message. The actual owner-authored wording is not part of this public specification. A local-only editor stores the message in browser localStorage under a private key; it is deliberately excluded from game saves and JSON backups. The owner enters the final wording on the target device. Do not commit private text to the public repository. The `{kedi}` token is replaced with the chosen cat name.

## 11. Audio and interface

- App-like full-screen presentation, not a conventional website layout.
- Calm, minimal interface that leaves the garden as the focus.
- Clear tool feedback and readable status.
- Optional short sound effects are implemented as original Web Audio tones; sound is off by default, can be toggled, and never plays before an explicit user gesture.
- Background music remains a separate optional art/audio deliverable. Do not autoplay or synthesize a looping substitute.
- Touch interactions must work without hover.
- Reduced-motion and readable contrast are desirable release polish.

## 12. Explicit non-goals

No 3D, multiplayer, accounts, cloud save, social feed, public sharing, competitive ranking, real-money purchases, daily chores, pet survival simulation or plant death in the first release.
