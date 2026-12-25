# Little Garden: World & Interaction Design

**Status:** Target spatial direction and interaction proposals, 25 Dec 2026. This document does not authorize early art production or arbitrary map expansion.

## 1. Spatial intent

The Home Garden is one compact place with several connected identities, not a set of disconnected object zones. Its composition should create readable routes, purposeful destinations, visual breathing room and believable relationships between structures, planting and nature.

The target is a small garden that feels complete. Do not enlarge the world to compensate for shallow interaction.

## 2. Spatial composition

Organize the existing map around four overlapping spatial roles:

### Living area
Cottage, veranda/door, mailbox, cat resting places and a small seating area. The entrance should naturally lead into the garden rather than feeling like a separate UI corridor.

### Growing area
The main flower beds and pots should read as a coherent garden composition. Beds should relate to paths and one another, with room for clusters and negative space.

### Natural area
The pond, shoreline, reeds, trees, grass and open lawn should feel like a connected natural pocket. The pond must have a legible water silhouette, a believable bank and accessible edge.

### Transition area
A winding path and the small meadow connection link the garden's corners. The meadow remains a modest extension of the same place, not a second large region.

These are spatial roles, not four rectangular map partitions. Use organic transitions and sightlines.

## 3. Map constraints and review questions

- Keep the current compact map boundary unless a measured layout review demonstrates that a small adjustment is necessary.
- Do not add new large zones or a broad exploration map.
- Re-evaluate the current 12 main beds and three meadow beds for footprint, access, visual rhythm and actual play value. Do not delete or migrate them merely because the target layout is changing.
- Preserve the existing gate unlock condition unless a separate progression review approves a change.
- Before proposing a map edit, inspect actual map coordinates, collision/occupancy rules, camera bounds, save representation and current device screenshots.
- Any changed persistent world layout requires a migration plan, backup compatibility and rollback consideration.

## 4. Pond as a place

The pond is not complete merely because water is rendered. Its spatial requirements:
- A clear water shape and readable edge.
- A natural shoreline transition using the existing logical map rules.
- Safe, walkable access to at least one side.
- A place to pause or interact without blocking paths or core planting.
- A relationship to nearby plants, stones, reeds and the cat.

Initial interaction target: one polished water response (for example a touch ripple) plus a coherent pond-side interaction spot. Further interactions are optional and should be justified by playtesting.

## 5. Object interaction contract

World objects should provide contextual behavior appropriate to their role:
- Flower/bed: species, growth state and valid gardening actions.
- Pond: water response and selected pond-side action.
- Cat: pet, call or selected short play interaction.
- Bench/resting spot: a calm pause/interaction where technically appropriate.
- Decoration: select, move, remove and placement preview.
- Mailbox: reveal and reread the private local letter.

A generic “action completed” toast is not a substitute for an object-specific response. Avoid making every prop interactive; each interaction must add a clear experience.

## 6. Navigation, placement and access

- Keep shared world-space occupancy and validity rules as the single source of truth.
- Preserve paths, mailbox reachability, cottage access, planting plots and essential touch hotspots.
- The cat must never become trapped by decoration placement.
- Placement preview and committed placement must use the same validation.
- Design tools must support touch, cancellation and clear invalid-position feedback.
- Bed creation/reshaping is restricted to approved garden-design zones and must not override reserved or non-plantable cells.

## 7. Visual production boundary

The map and interaction model can be redesigned using diagrams, coordinates, procedural geometry and test fixtures. Do not produce or integrate final terrain tiles, autotile transitions, custom sprites, production illustrations or final animation assets during gameplay-first work.

The final visual phase will revisit composition and art together, after spatial rules and gameplay are stable. The approved whole-world 2.5D architecture remains the rendering foundation; it does not change logical occupancy or save coordinates.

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
