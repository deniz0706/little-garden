# Little Garden: Core Gameplay Design

**Status:** Target design and proposals, 25 Dec 2026. Existing mechanics are described as current baseline where stated. Proposed systems are not implementation claims.

## 1. Core loop

The intended loop is:

1. Notice a part of the garden the player wants to improve.
2. Choose a plant, bed arrangement, object or interaction that suits that intention.
3. Make the change using clear, low-friction tools.
4. See an immediate world response.
5. Return later to observe growth or a changed garden state.
6. Discover a new option, complete a self-directed garden project or simply enjoy the place.

Planting, watering and harvesting remain important, but the overall goal is creating and inhabiting a personal garden, not repeating a crop-production treadmill.

## 2. Gardening depth

### Current baseline
- Six flower species, five growth stages, elapsed-time growth, optional bounded watering support and harvest.
- Plants do not die, rot or lose progress because the player is absent.
- Existing flower and save systems must be preserved unless a reviewed migration is necessary.

### Target direction
Each flower should have a recognizable identity beyond a different growth timer. Candidate dimensions include:
- Visual form, mature footprint and growth silhouette.
- Preferred light or garden micro-location.
- Moisture/soil preference, represented gently and legibly.
- Suitable groupings or visual combinations.
- Distinct discovery notes and collection information.

These dimensions are proposals. Do not implement hidden numerical simulation or harsh suitability penalties. A less suitable placement should remain viable; a preferred placement may offer a gentle visual, discovery or convenience benefit.

### Plant combinations
Explore adjacency and grouping as expressive design opportunities:
- Mixed or single-species beds.
- Color and height composition.
- Selected compatible groupings that invite ambient visitors.
- Optional discovery moments for meaningful combinations.

Do not turn combinations into mandatory optimization, a best-crop meta or a puzzle with one correct answer. The player should be free to plant for appearance.

### Species scope
Keep the initial six species as the quality target. The example profiles (tulip, daisy, lavender, rose, peony, hydrangea) are design hypotheses, not approved hidden stats. More species are lower priority than making the initial set distinct.

## 3. Garden design tools

### Target capabilities
Within clearly designated garden-design zones:
- Create, resize, reshape or remove a planting bed, subject to world-space validity.
- Arrange plants in a bed with useful placement feedback.
- Place paths, pots and decorations.
- Move and remove placed objects safely.
- Preview valid and invalid placement before committing.
- Cancel an operation and undo the most recent design action where feasible.
- Preserve access to paths, mailbox, cottage and essential interactions.

Do not allow arbitrary planting over water, paths, structures or reserved cells. Flexibility belongs inside validated design areas, not everywhere on the map.

The exact freeform/grid model, bed geometry and undo history are open design/technical decisions. Prototype the smallest coherent version before committing to persistent data changes.

## 4. Self-directed garden projects

Projects provide optional direction without daily-task pressure.

Candidate projects:
- Cottage entrance.
- Pond edge.
- Mixed flower bed.
- Quiet sitting corner.
- Meadow arrangement.

A project describes an outcome, not a rigid sequence of chores. It should accept multiple valid player designs and complete when the intended spatial result exists. Completion should be reflected in the world and may unlock a modest new design option or collection note.

Projects must:
- Be optional and resumable.
- Have no deadline, streak or missed reward.
- Avoid repetitive counts such as “water five times”.
- Never require one exact decoration or layout unless that item is itself the subject.
- Avoid creating a second currency or grind loop.

Project detection and reward rules are proposals requiring separate balancing and save-design review.

## 5. Pond and environmental interactions

The pond should become a destination, not merely a blue map feature. Candidate interactions:
- Tap water to create a short ripple response.
- Toss a small stone if the interaction feels tactile and calm.
- Sit or pause at a designed pond-side spot.
- Observe a few restrained water/shore details.
- Let the cat occasionally sit or watch nearby.

Prioritize a coherent shoreline, readable edge, walkable access and one excellent interaction over a large list of mini-games. Do not add a large pond minigame system.

## 6. Cat companion

The cat remains a companion, not a pet-care simulation.

Candidate player interactions include calling the cat, a short toy interaction, petting, and inviting it toward a nearby valid spot. Its autonomous behavior may reflect the garden's cozy places and selected points of interest.

No hunger, thirst, feeding requirement, cleaning, illness, death, affection decay or penalty for absence. No mandatory daily interaction. Avoid adding a relationship meter merely to quantify attachment.

## 7. Ambient life

Birds, butterflies and insects are atmosphere-first. They may react to flowers, water, weather, local time or the cat, but:
- They do not replace core gardening or design gameplay.
- They do not require a response.
- They do not create deadlines or daily attendance.
- Only a few genuinely meaningful first-time discoveries enter the collection.

## 8. Economy and progression

Yaprak remains the only currency. It should support seeds and a small, curated set of garden-design options.

Principles:
- Avoid grind and extreme reward gaps between species.
- Do not make one flower the only rational crop.
- Reward variety and exploration without punishing aesthetic choices.
- Spend should create visible garden change or meaningful freedom.
- Do not add flower selling, bouquets, crafting chains, premium currency or a second currency.

Progression should primarily unlock creative options and meaningful discoveries. The existing six-species meadow unlock can remain, but it is not the only reason to play.

## 9. Collection

Keep the flower collection useful and revisitable. It may also record a limited number of meaningful combinations, garden projects or cat/world discoveries. Do not turn every ambient animation into a collectible or turn the collection into a checklist that dominates the garden.

## 10. Action feedback standard

Every meaningful action should have:
- Immediate tactile/visual response.
- A clear state change in the world or interface.
- A persistent result when the action changes saved state.
- Contextual information rather than a generic “done” toast.

Examples:
- Watering visibly changes the soil/plant state; text is secondary.
- Harvest has a restrained action response, updates the bed, inventory/Yaprak and collection only when appropriate.
- Placement follows the pointer/finger with a valid preview, then settles into the world.
- A new discovery opens a meaningful collection entry, not a repeated generic announcement.

Feedback must remain readable at phone and tablet scale and respect reduced-motion settings.

## 11. UI principles

- Keep the garden as the main screen and dominant visual focus.
- Keep currency and navigation quiet.
- Separate gardening and garden-editing modes only where that reduces accidental actions.
- Use object-specific contextual actions for flowers, pond, cat and decorations.
- Avoid large overlays, repeated status spam and multi-tap flows for simple actions.
- Every essential action must work by touch; no hover-only affordances.

## 12. Explicit non-goals

No daily login rewards, streaks, plant death, cat care meters, compulsory watering, extra currencies, bouquet/crafting/flower-selling systems, giant map, sprawling quests, huge decoration catalogue, ambient-event spam or mandatory project checklist.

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
