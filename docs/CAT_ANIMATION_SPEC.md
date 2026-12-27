# Companion animation and world art contract

Use [the pose viewer](cat-motion.html) from a local HTTP server. It uses the game's procedural rig, has no garden save and never starts the game. Choose a pose, drag the direction through ±180°, vary speed, pause and step. Reduced motion starts paused. The scrolling dots show travel relative to the ground.

## Runtime

- The simulation owns one logical 2D position. The camera projects it through 76×38 diamonds. At zoom 1, a displacement projects to (38 × (dx − dy), 19 × (dx + dy)). Camera movement cannot drive gait.
- `cat-behavior.js` selects timed rests and preferences. The coordinator resolves destinations and discoveries. `cat-motion.js` advances collision-checked travel, derives clips and blends pose channels. `garden-render.js` reads the sample without advancing time.
- Use 33 ms fixed ticks. A frame can consume at most six ticks. Hidden and reduced-motion pages stop the interval. Resume discards stale time. Growth uses wall time independently. At 0.018 cells/tick, a straight axial step projects to about 0.765 reference pixels.
- Positive screen Y is down. Zero faces right. Positive angles turn clockwise. Project travel before taking atan2. Turn by the shortest angular distance with an exponential response of 11/s. During visitor pauses the cat can turn without taking a step.
- One stride spans 22 projected pixels. Alternate diagonal pairs by half a cycle. Each stance foot travels back 11 pixels over half a cycle, then lifts in recovery. Keep phase across starts, stops and turns. Body, head, tail and ears have independent channels.
- Blend weights exponentially at 15/s for walking, 4/s for sleep and 9/s otherwise. Sleep exits via a 1.6 s stretch. Sitting and rising use the same height channel in opposite directions. Preserve rig state on camera changes. Rebuild transient state after a successful restore. No clip, atlas frame or blend weight belongs in JSON.
- Static mode uses the chosen pose without cyclic motion. Affection and visits still work. No separate animation timer is needed for effects.

## Reference poses and suggested sheet cadence

| Clip | Reference pose | Frames | Timing |
|---|---|---:|---|
| idle | Four planted paws, soft breathing and ear motion | 6 | 180 ms |
| walk | Left front and right rear in stance, opposite pair recovering | 12 | Distance-driven |
| sit | Lower rump, upright head | 6 | 160 ms |
| sleep | Curled body, tail tucked, closed eyes | 6 | 250 ms |
| stretch | Reach forward, head low, hindquarters raised | 10 | 160 ms |
| drink | Seated with muzzle lowered, shallow nod | 8 | 130 ms |
| play | Lift forepaws, rebound with tail counterweight | 8 | 110 ms |
| sniff | Nose near blossom, small head dip | 8 | 150 ms |
| pet | Lean into touch, eyes close | 8 | 160 ms |
| watch | Track visitor, ears forward | 6 | 180 ms |

Blink and ear flicks are overlays in the procedural rig. Turning, standing up and waking are transitions. The proposed sheet timings are production starting points. The current rig has continuous timing. For multipart art reuse pose channels directly. For full-frame art author matching first and last poses and inspect transitions in motion before acceptance. The optional sheet adapter currently selects one frame, without texture cross-fading.

## Sheet and ground contract

Use transparent local PNG or WebP. Start with 96×96 source pixels at 2× density per cat frame. Ground origin (48,76) maps to (0,0) at the projected position. Keep the same anchor across frames. Baseline paws sit within approximately ±8 logical pixels of center and ±4 vertically. Reference contact shadow radii are 15×5 at (0,4) in logical pixels. Use separate shadows, no opaque tile backgrounds. Keep all sheets within a tested mobile decode budget. Start at 2048×2048 or smaller.

`GardenAtlas.load("./assets/companion.webp", clips)` decodes one local sheet. The following is a format example, with no shipped sheet.

```js
const clips = {
  "cat.walk.0": {
    scale: 2, ms: 80, shadow: [15, 5],
    frames: [[0, 0, 96, 96, 48, 76], [96, 0, 96, 96, 48, 76]]
  }
};
```

- Frames are [source X, source Y, width, height, anchor X, anchor Y]. Each install atomically replaces the registry for one sheet. Decode failure or an invalid clip retains the previous registry. Missing keys and paint failures fall back to procedural drawing. No artwork is loaded by default. Add approved assets to the shell and the shell regression before enabling them, and bump the worker version.
- Sample the continuous angle at the sheet boundary only. View indices 0 through 7 advance clockwise from right. Walk phases wrap around one stride. Other frame indices use elapsed milliseconds within the clip. Direction changes preserve time.
- Other keys include `soil.bare`, `soil.prepared`, `soil.wet`, `flower.TYPE.STAGE` (six species × five stages), `decor.TYPE`, optional `.lit` or `.bloom.ID`, `gate.open`, `gate.closed`, `butterfly`, `fern` and ambient event names. Terrain, path diamonds, water clipping and weather remain procedural.
- Trees, house, bridge rails, arch, mailbox, sign and birdhouse require both `.rear` and `.front` on the same anchor. Use keys tree, house, bridge, gardenarch, mailbox, gardensign and birdhouse. Put shadows on the rear pass. Ground surfaces draw first. Sort world items by x+y plus occlusion offset, x−y, layer, order and insertion sequence. Cat depth accounts for the four-pixel foot offset. Tint follows world drawing. Keep hit tests in world space.
- To add a clip, extend the clip names, state resolver, procedural pose channels and preview labels. Test at rest, during turns and at several speeds. Supply sheet keys only after the procedural fallback works. Run test_cat_motion, test_atlas_contract, test_isometric_rendering, test_pose_preview and test_session. Inspect actual phone and tablet overlap, feet, shadow, clipping, power and reduced motion before accepting production art.
