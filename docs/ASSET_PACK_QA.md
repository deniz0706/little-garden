# First Generated Asset Pack: QA Inventory

**Status:** review candidate, not runtime-integrated  
**Review date:** 2026-12-22  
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
6. The five flower images per species must be checked for semantic growth order before mapping to stage IDs.
7. The nine cat images are pose/action candidates, not a validated continuous walk animation.

## Runtime integration map

The current renderer already exposes these IDs:

- Ground: `ground_grass`, `ground_edge`, `ground_path`, `ground_soil`, `ground_planted`
- Environment: `cottage`, `pond`, `tree_oak`, `tree_blossom`, `tree_willow`, `mailbox`
- Decor: `decor_pot`, `decor_bench`, `decor_lantern`, `decor_stepping_stone`
- Cat: `cat_idle`, `cat_walk`, `cat_sit`, `cat_sleep`
- Flowers: `flower_<species>_stage_<0-4>`

The current runtime manifest is intentionally empty. Do not copy `asset-review-manifest.json` over `assets/asset-manifest.json`: its fields and provisional IDs do not match the runtime schema.

## Next steps

1. Use a binary-safe method to add approved PNGs under `assets/`.
2. Choose the best crop/version for each renderer slot.
3. Verify stage order, logical dimensions and ground-contact anchors.
4. Add runtime manifest records only after the corresponding image files exist in the repository.
5. Run the existing sprite validator and inspect phone/tablet rendering.
6. Replace procedural placeholders only after visual acceptance.

**Release gate:** P0-A remains open until the complete garden reads as one coherent painterly isometric scene without visible matte artifacts or geometric placeholder art.

## WebP import bundle validation (2026-12-22)

- Re-encoded all 98 non-source PNG sprites as lossless WebP with RGBA transparency.
- Re-opened every WebP after encoding and verified its pixel dimensions, RGBA mode and non-zero file size.
- The first WebP archive contained one zero-byte effect file; this was caught and corrected by rebuilding the archive from the PNG sources.
- Corrected archive: `Little_Garden_WebP_Import_Bundle_v2.zip` (98 WebP files, 15,181,349 bytes compressed; ZIP integrity test passed).
- The archive contains an `assets/` directory and `IMPORT_INDEX.json` with dimensions and file sizes.
- This validates packaging only. It does not approve camera consistency, anchors, growth-stage order or runtime integration.
