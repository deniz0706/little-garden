# Little Garden Art Bible v1

## 1. Visual identity
Little Garden is a quiet, intimate spring garden. The world should feel hand-painted, tactile and lived-in, with the warmth of a premium cozy indie game.

**Target:** painterly 2D isometric illustration.
**Do not use:** pixel art, flat vector shapes, thick black outlines, generic 3D renders, photorealism, mismatched stock assets or emoji-like characters.

## 2. Camera and composition
- Fixed isometric projection, approximately 2:1 ground diamonds.
- Consistent camera angle and object scale across all assets.
- Ground contact points and sprite anchors must be explicit.
- Important interactive objects must remain visually readable at phone scale.
- Keep the central cottage, pond and flower beds legible in portrait framing.
- Avoid visual clutter; preserve calm negative space and clear paths.

## 3. Palette
Use a restrained natural spring palette:
- Leaf greens: sage, moss and soft olive.
- Warm neutrals: oat cream, parchment, light wood and muted soil.
- Flower accents: dusty rose, soft lilac, butter yellow and restrained sky blue.
- Water: muted blue-green with soft reflected light.
- Night: deep desaturated blue-green, never pure black.

Avoid neon saturation and harsh pure white/pure black.

## 4. Lighting and texture
- Consistent soft light from upper-left.
- Soft contact shadows beneath objects.
- Subtle brush texture and layered painted edges.
- Organic silhouettes; avoid mechanically perfect circles and rectangles.
- Keep texture scale consistent. No object should look sharper or more photographic than its neighbors.

## 5. Character: the cat
- Fluffy cream-white long-haired cat.
- Warm peach/cream shadows, pink nose and inner ears, gentle expressive eyes.
- Rounded silhouette, voluminous chest fur and curled fluffy tail.
- Personality is curious, calm and affectionate, not overly cartoonish.
- Required states: idle/breathing, walk, sit, sleep, tail motion, curious tap reaction.
- Keep head/body proportions and facial markings consistent in every frame.
- No accessories unless later earned as in-game decorations.

## 6. Plants
Initial species: pink tulip, white daisy, purple lavender, pink rose, pink peony and blue hydrangea.
Each species needs five readable growth states: seed, sprout, young, bud and bloom.
- Keep the same pot/soil footprint and ground anchor across stages.
- Growth stages must be distinguishable at small screen sizes.
- Flower colors should remain natural and slightly muted.
- Do not make plants wither to the point of looking dead.

## 7. Environment asset groups
- Terrain: grass variants, soil, path, edge transitions.
- Cottage: roof, walls, door, windows, chimney and veranda as modular pieces where practical.
- Pond: water surface, bank, reeds, lily pads and small ripples.
- Vegetation: trees, bushes, grasses and flowers.
- Props: mailbox, bench, lamp, watering can, pots, cat bed and toys.
- Effects: rain, drifting pollen, fireflies, water sparkle and soft ambient particles.

## 8. Export and integration rules
- Prefer transparent PNG or WebP for raster assets.
- Export at 2x or 3x target display size.
- Use consistent file naming: `category_subject_state_variant.png`.
- Document logical size, pixel dimensions, anchor point and intended draw order.
- Keep sprites separate from the background so gameplay objects remain interactive.
- Avoid baking shadows that should be dynamic; static painted contact shading is acceptable.
- Include a contact sheet for visual consistency review before integration.

## 9. Quality gate
An asset is accepted only if:
1. It matches the palette, camera, lighting and brush texture above.
2. It reads clearly at actual mobile display size.
3. Its anchor and scale align with neighboring assets.
4. It has no unwanted opaque background or edge halo.
5. It can be integrated as an independent game object where interaction is required.

A technically valid image that fails the visual consistency test is not done.
