# First Generated Asset Pack: QA Inventory

**Status:** selected assets runtime-integrated; visual acceptance still pending  
**Audit date:** 2026-12-23  
**Source:** 14 exported 2720×1530 JPG sheets supplied for Little Garden

## Inventory

| Category | Count | Contents |
|---|---:|---|
| Flowers | 30 | Six species, five extracted growth illustrations each |
| Cat | 9 | Six poses and three action/pose illustrations |
| Environment | 6 | Trees, fern, mushroom/flower cluster, pond and bridge |
| Structures | 6 | Gate/fence variants, mailbox, sign and flower arch |
| Decor | 11 | Bench, lantern, watering can, birdhouse, pots, stool, table, shelf, tools and alternate views |
| Ground | 6 | Grass, grass/soil transition, dirt, stone path and prepared soil |
| Effects | 30 | Water drops/splash, sparkles, leaves and small ambient particles |
| **Total** | **98** | |

## Processing and verification

- All 14 original JPGs are preserved in the review package.
- 98 separate PNG files were produced with RGBA transparency using an automated warm-paper color matte.
- PNG dimensions and non-empty alpha bounds were checked.
- The ZIP archive passed `unzip -t`.
- A contact sheet is included in the review package.

## Known limitations

1. The alpha matte is automated. Pale edges may have a halo or lose subtle color; visual inspection is still required.
2. Flower soil bases and cat grass bases were retained intentionally. They are part of the illustration and affect the correct ground anchor.
3. Some particle exports are tiny fragments. Treat them as particle/atlas components, not full-size world objects.
4. A few decor items have alternate views. Select the best matching version rather than loading duplicates by default.
5. Source sheets are not perfectly consistent in isometric camera projection. Normalize logical size and anchors in the actual scene.
6. Flower stage order was reviewed and mapped in the runtime manifest; visual readability at actual gameplay zoom remains unapproved.
7. The nine cat images are pose/action candidates, not a validated continuous walk animation.

## Runtime integration map

The renderer exposes these runtime slots (some optional slots still use procedural fallbacks):

- Ground: `ground_grass`, `ground_edge`, `ground_path`, `ground_soil`, `ground_planted`
- Environment: `cottage`, `pond`, `tree_oak`, `tree_blossom`, `tree_willow`, `mailbox`
- Decor: `decor_pot`, `decor_bench`, `decor_lantern`, `decor_stepping_stone`
- Cat: `cat_idle`, `cat_walk`, `cat_sit`, `cat_sleep`, `cat_meow`, `cat_stretch`, `cat_leap`, `cat_pose_sit`
- Flowers: `flower_<species>_stage_<0-4>`

The runtime manifest is now populated with the selected production candidates, including all 30 flower stages, cat state atlases, cottage, ground, environment and selected props. Do not copy `asset-review-manifest.json` over `assets/asset-manifest.json`: its fields and provisional IDs do not match the runtime schema.

## Next steps

1. Inspect the current integrated scene on the target phone/tablet at normal gameplay zoom.
2. Record scale, ground-anchor, alpha-edge and depth-overlap defects by asset ID.
3. Adjust logical sizes and anchors only from observed visual evidence.
4. Evaluate remaining fence, decor and effect candidates without crowding the garden.
5. Run the sprite validator and full regression workflow after each asset change.
6. Remove procedural fallbacks only after the complete scene passes visual acceptance.

**Release gate:** P0-A remains open until the complete garden reads as one coherent painterly isometric scene without visible matte artifacts or geometric placeholder art.

## WebP import bundle validation (2026-12-22)

- Re-encoded all 98 non-source PNG sprites as lossless WebP with RGBA transparency.
- Re-opened every WebP after encoding and verified its pixel dimensions, RGBA mode and non-zero file size.
- The first WebP archive contained one zero-byte effect file; this was caught and corrected by rebuilding the archive from the PNG sources.
- Corrected archive: `Little_Garden_WebP_Import_Bundle_v2.zip` (98 WebP files, 15,181,349 bytes compressed; ZIP integrity test passed).
- The archive contains an `assets/` directory and `IMPORT_INDEX.json` with dimensions and file sizes.
- This validates packaging only. Selected assets have since been mapped into the runtime manifest and renderer; packaging validation still does not approve camera consistency, anchors, alpha edges or in-game visual quality.

## Visual QA: flower stage order and cat poses

The extracted filename suffixes reflect crop order, not growth order. A contact-sheet review corrected the semantic order below. These mappings are included in WebP import bundle v3's `IMPORT_INDEX.json`.

| Species | Seed | Sprout | Young | Bud | Bloom |
|---|---|---|---|---|---|
| Daisy | 04 | 05 | 02 | 03 | 01 |
| Hydrangea | 04 | 05 | 01 | 02 | 03 |
| Lavender | 04 | 05 | 02 | 03 | 01 |
| Peony | 04 | 05 | 02 | 03 | 01 |
| Rose | 04 | 06 | 02 | 03 | 01 |
| Tulip | 04 | 05 | 02 | 03 | 01 |

### Cat pose review

- `cat_pose_01`: standing/walking base pose.
- `cat_pose_02`: alternate walking step; only two walk candidates exist, so do not present this as a finished loop.
- `cat_pose_03` and `cat_pose_05`: front-facing sitting alternatives.
- `cat_pose_04`: stretch/play crouch.
- `cat_pose_06`: curled sleeping pose.
- `cat_action_01`: jump/reach toward butterfly.
- `cat_action_02`: standing, looking toward butterfly.
- `cat_action_03`: alternate front-facing sit.

### Visual observations

- Environment sheet includes a coherent leafy tree, fruit tree, fern, mushroom cluster, pond and bridge; all are viable candidates pending anchor calibration.
- Flower illustrations retain soil/ground bases. Keep those bases and set anchors at their actual bottom contact point rather than trimming them away.
- Cat illustrations also contain grass/soil bases. Their anchors must account for the base, not the cat's paws alone.
- The art style is broadly coherent, but the renderer must be checked at actual phone scale before replacing placeholders.
- Bundle v3 adds the corrected flower ordering and cat pose notes to `IMPORT_INDEX.json`; v2 is superseded.
