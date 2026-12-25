# Little Garden: Game Vision

**Vision status:** Approved direction, 25 Dec 2026. This document defines product intent. Detailed mechanics remain proposals until their own acceptance criteria are approved and implemented.

## The promise

**A little garden, entirely yours.**

Little Garden is a small, personal garden game about shaping one coherent place, growing a handful of distinctive flowers, discovering how its corners and inhabitants respond, and choosing to spend time there.

The game is not trying to be large. Its quality comes from depth, coherence, responsiveness and personal ownership within a deliberately small space.

## The player experience

The player should be able to:
- Look at the garden and understand it as a believable place, not a collection of unrelated objects.
- Make meaningful choices about what to grow, where to grow it and how to arrange the space.
- See lasting, readable consequences from their actions.
- Develop small areas of the garden in their own style.
- Discover quiet interactions with the pond, cottage, objects and cat.
- Leave without anxiety and return to a garden that has waited safely.

A satisfying short visit should contain at least one chosen action and a visible result. A longer-term visit should reveal new possibilities, not a larger pile of chores.

## Three inseparable pillars

1. **Create the garden:** shape beds, planting arrangements, paths, seating and small areas within a coherent bounded map.
2. **Grow the garden:** cultivate a small roster of flowers with distinct identities and gentle, understandable preferences.
3. **Live in the garden:** interact with the pond, cat, cottage and surroundings without turning them into maintenance obligations.

If one pillar is missing, the experience feels incomplete.

## Scope and scale

- One compact Home Garden, with its small meadow extension retained as part of the same place.
- A small number of flower species with meaningful differences. Six is the initial target; adding many more is not the solution to shallow gameplay.
- One currency: Yaprak.
- One companion cat.
- A small number of meaningful environmental interactions.
- No giant world, sprawling region list, large quest campaign or content catalogue.

The existing 12 main beds and three meadow beds are not automatically approved as the final layout. Their footprint and composition must be evaluated against the map and garden-design goals before any removal or save migration is proposed.

## Emotional and pacing rules

- Calm, welcoming, intimate, natural and gently playful.
- No punishment for absence.
- No plant death, rot or lost growth.
- No cat hunger, thirst, illness, death, affection decay or compulsory care.
- No daily login rewards, streaks, timers that pressure attendance, task spam or grind.
- No extra currency, flower-selling, bouquet crafting or complex production chains.
- Ambient birds and insects support the place; they are not substitutes for gameplay.

## Quality bar

Every gameplay feature should answer:
1. What can the player do?
2. What meaningful choice does it create?
3. How does the world respond?
4. What lasting or discoverable result does the player see?
5. How does it connect to the garden, flowers, cat, economy or progression?
6. Why might the player use it again without repeating an identical chore?

A feature that only adds a notification, counter or decorative object does not meet the gameplay bar by itself.

## Visual-production boundary

Gameplay and spatial rules come first. Keep the current simple procedural Canvas baseline while systems are being designed and validated. Final sprites, terrain/autotile artwork, custom art production, animation polish, lighting polish and the complete 2.5D art pass remain the final phase. The 2.5D technical architecture may continue as needed, but it must not be used as a reason to begin final asset production early.

## Platform and technical guardrails

- Preserve the lightweight vanilla HTML/CSS/JavaScript + Canvas 2D PWA.
- Preserve phone and tablet touch support.
- Preserve offline/local-first operation.
- Preserve IndexedDB data and legacy-save/JSON backup compatibility.
- Any future persistent-state change requires an explicit migration and backup/import compatibility tests.
- Do not rewrite working systems merely to match a new document structure.
- The private letter body remains local-only and must never enter repository files, logs, telemetry or JSON backups.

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
