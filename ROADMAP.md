# Little Garden Development Roadmap

> Goal: deliver a polished, installable, offline-first cozy garden game. The current geometric Canvas artwork is prototype-only and is NOT an acceptable final visual style.

## Product guardrails
- Mobile-first portrait PWA; installable and usable offline after first load.
- 2D isometric garden with a consistent camera, soft upper-left lighting, painterly hand-crafted art.
- Natural spring atmosphere, warm greens and creams, muted pastel accents.
- No pixel art, no flat geometric placeholder art in the release build.
- Modular transparent assets: terrain, cottage, pond, plants, props, cat and effects must remain independently renderable/interactable.
- Local-first save. No account or backend required for the first release.
- Do not invent or commit the private personal letter text. Add it only after the owner supplies it.

## Workstreams

### A. Art direction and asset production (P0)
- [ ] Lock an Art Bible: palette, brush texture, perspective, scale, lighting and outline rules.
- [ ] Produce a consistent asset sheet for terrain, paths, cottage, pond, trees, flower beds and props.
- [ ] Produce the cream-white fluffy cat as a consistent multi-state character: idle, walk, sit, sleep, tail motion.
- [ ] Produce six flower species with five growth stages, matching the same visual style.
- [ ] Export transparent PNG/WebP assets at suitable 2x/3x resolution and document filenames/anchors.
- [ ] Integrate assets into the renderer and remove geometric placeholder drawings.
- Acceptance: the full garden scene reads as one coherent hand-painted isometric game, not a collection of mismatched images.

### B. Core garden gameplay (P0)
- [ ] Validate planting, watering, elapsed-time growth and harvesting.
- [ ] Add inventory/seed loop and collection book.
- [ ] Add decoration placement and persistence.
- [ ] Expand cat interactions and ambient animations.
- [ ] Add mailbox/letter reveal; personal text remains external until supplied.
- Acceptance: all core actions work on touch devices and survive reload.

### C. PWA, persistence and reliability (P0)
- [ ] Move save data to IndexedDB with migration from the current localStorage prototype.
- [ ] Add JSON export/import backup.
- [ ] Verify manifest icons (192px and 512px), install prompt behavior and standalone layout.
- [ ] Verify service-worker cache/update behavior and offline launch.
- [ ] Test portrait mobile layouts, safe areas, touch targets and reload recovery.
- Acceptance: a fresh install works offline after first successful load and user progress is retained.

### D. Polish and release QA (P1)
- [ ] Add sound/music toggles and gentle feedback.
- [ ] Check performance on mid-range mobile hardware.
- [ ] Check accessibility: readable text, contrast, reduced-motion fallback.
- [ ] Run a clean-device acceptance test and fix all P0 defects.
- [ ] Prepare release notes and a stable release tag.

## Suggested sequence
1. Art Bible + asset pipeline.
2. Main environment assets and cat.
3. Renderer integration and interactive object anchors.
4. Flower growth art + garden gameplay.
5. Persistence, backup and PWA reliability.
6. UI polish, audio, device QA and release.

## Definition of done
A task is done only when its acceptance criteria are met, it is tested on a touch device where relevant, and the change is documented in its issue/PR. Placeholder visuals must be explicitly labelled as temporary and cannot be treated as release-ready.
