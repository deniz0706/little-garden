# Little Garden: P0 Physical-Device Acceptance Runbook

> This is a personal gift. Run the checks gently and preserve the existing garden. Do not use the real private letter text in screenshots, issue comments, chat messages or backups.

## Before testing

1. Use the production PWA at `https://deniz0706.github.io/little-garden/`. Hosted PR previews are disabled.
2. Connect to the internet and open the app once. Wait until the garden is fully rendered.
3. Open **Yedek** and export a JSON backup before testing. Keep that file private and local.
4. Record device model, OS version, browser name/version, whether the app is installed, date and time.
5. Do not clear browser data or uninstall the existing PWA until the backup is safely stored.

## G0. Map composition and camera baseline

Run this section before any new pond interaction or map/layout change. Use the current production build, not a PR preview.

Preferred target devices for this project:
- Huawei MatePad 11.5 S (tablet).
- iPhone 13 Pro (phone).

Record the exact OS and browser/PWA versions used. A prior MatePad test covered PR #158 only; it does not accept the later merged rendering changes or the current production build.

- [ ] Capture one screenshot at the default camera position on each device.
- [ ] Capture one screenshot at the closest usable zoom and one at the widest usable zoom on each device.
- [ ] Confirm all 12 home beds are visible/reachable as intended, without implying that all must fit in one viewport.
- [ ] Confirm the three meadow beds read as a coherent small expansion and remain reachable after the gate opens.
- [ ] Inspect the pond outline, shoreline, bridge/path connection and water hit area at each zoom level.
- [ ] Inspect the cottage, veranda, mailbox and letter-access route. No essential hotspot should be obscured by a decoration or HUD element.
- [ ] Pan to all map edges. Confirm the camera neither exposes unintended empty space nor traps a meaningful area outside the usable viewport.
- [ ] Compare tap targets before and after pan/zoom. Record any hotspot that becomes misaligned or difficult to reach.
- [ ] Keep screenshots free of private letter content, personal names and account information.

Record a concise result for each device: default view, zoomed view, 12+3 bed composition, pond/path/cottage/mailbox access, camera bounds and touch-target alignment. Attach screenshots only if they contain no private content.

## A. Current-build gameplay and touch

Run on the installed Android tablet and iPhone where available.

- [ ] Open the garden and confirm the HUD, tool row and shop controls fit without clipping or covering essential world interactions.
- [ ] Pan with one finger. The garden should move smoothly and old frames must not remain painted on the Canvas.
- [ ] Pinch to zoom in/out. The zoom focus should remain under the fingers and the camera should remain usable afterward.
- [ ] Select each core tool and confirm the active state changes without a page refresh or Canvas ghosting.
- [ ] Prepare one empty designated bed, plant a seed, water it, close/reopen the app and confirm the plant remains.
- [ ] After the growth time has elapsed, harvest once. Confirm the exact Yaprak and seed/collection changes.
- [ ] Tap the same harvest/action area again. No duplicate reward or seed consumption should occur.
- [ ] Open the shop, inspect balances, and make one safe purchase only if desired. Confirm the balance and inventory update once.
- [ ] Place one decoration on valid open ground. It should be fully opaque.
- [ ] Attempt to place/move it on a planting bed or protected path/mailbox/cottage area. The invalid preview should be clear and the action rejected.
- [ ] Move the decoration to another valid tile, cancel a move once, then remove it. Inventory should return exactly once.
- [ ] Reload and confirm the final decoration position and inventory remain exact.
- [ ] Tap the cat, direct it toward a safe open tile, and observe its interaction without blocking gardening controls.
- [ ] Check the cat against planted soil and tall props. It should render at the correct ground depth; no new overlap or ghosting should appear.
- [ ] Open the mailbox, close the letter, and reopen it. The modal should be readable and dismissible.

**Important:** on #208 check eight-direction procedural motion, paw contact and still poses under reduced motion. Follow the cat across the bridge and past tall objects at both zoom limits. Check that the near rail covers the feet and the far rail stays behind. Production sprites remain deferred. The old reported opacity, cat-depth and Canvas-ghosting failures must be retested against the merged fixes.

## B. First-run onboarding and mailbox discovery

Use a genuinely fresh browser profile or a second device. Do not erase the existing garden just to test onboarding.

- [ ] Open the app with no existing save and confirm the cat-naming dialog appears.
- [ ] Enter a temporary test name (not a private real name).
- [ ] Confirm the first hint explains preparing a designated bed.
- [ ] Choose Seed before preparing soil. The guide must not skip the soil step.
- [ ] Prepare a valid bed, select Seed and plant the first seed.
- [ ] Confirm the completion hint mentions the mailbox without covering the garden or stealing taps.
- [ ] Open the mailbox and confirm the generic/default letter works.
- [ ] Dismiss the hint, reload, and confirm onboarding does not replay.
- [ ] Confirm the returning player opens directly into the garden.

## C. Installed-PWA update and offline continuity

Perform this on the existing installed app after saving a backup.

- [ ] Open the installed PWA while online and wait for it to finish loading.
- [ ] Close it fully and reopen it while online once, allowing the service worker to activate the current v31 app shell.
- [ ] Make one small reversible state change, reload, and confirm it persists.
- [ ] Enable airplane mode / disable Wi-Fi and mobile data.
- [ ] Launch the installed PWA from its home-screen icon. It should cold-launch to the garden without a network connection.
- [ ] Open the mailbox and confirm the same-device letter remains available offline.
- [ ] Close and reopen/reload while still offline. The garden and saved progress should remain available.
- [ ] Restore connectivity and reopen once. Confirm normal operation resumes.

If the installed app does not update, record the exact device/browser behavior. Do not repeatedly clear site data or uninstall the PWA before preserving a backup.

## D. Backup export/import round-trip

Use a second browser profile or a second device as the destination.

- [ ] Export a backup from the source device.
- [ ] Import it into a fresh profile/device and confirm the replacement prompt is understandable.
- [ ] Compare the following before/after: planted plots and timestamps, Yaprak, seed inventory, discovered flowers, claimed milestones, decorations and their coordinates, cat name and cat state.
- [ ] Confirm the meadow remains unlocked if all six flower species were discovered.
- [ ] Confirm the private letter text does **not** transfer through JSON backup. This is expected; it remains local to the source device.
- [ ] On the destination profile, open the mailbox and confirm the generic/default letter appears until that device is configured locally.

## E. Private letter handoff

Only the owner performs this step on the intended gift device.

- [ ] Open the local letter editor and enter the final private wording directly on the device.
- [ ] Save, close, reopen the editor and confirm the wording is still present.
- [ ] Open the mailbox and confirm the rendered letter is correct.
- [ ] Close/reopen the app and repeat the mailbox check.
- [ ] Go offline and confirm the same-device letter remains readable.
- [ ] Export a game backup and confirm the private wording is not included. Do not send the backup or letter text to anyone.
- [ ] Do not put the wording into the repository, tests, screenshots, issue comments, logs or this runbook.

## F. Storage interruption and quota observations

Do not deliberately fill the device or corrupt the only copy of the garden.

- [ ] After exporting a backup, perform one normal save action and immediately force-close the app. Reopen and check whether the last completed action persisted.
- [ ] Repeat only if safe and convenient. Record whether the action was saved, not saved, or unclear.
- [ ] If the browser/OS exposes a genuine storage quota or eviction event during normal use, record it. Do not manufacture one by filling storage with unrelated data.
- [ ] If no safe/reproducible quota condition is exposed, mark it **not reproducible on this device**, not passed.
- [ ] If a save appears missing or inconsistent, stop testing and preserve the backup before any restore attempt.

## Result template

For each device, report only the following. Do not include the private letter or the backup file.

```text
Device:
OS version:
Browser/version:
Installed PWA or browser tab:
Test date/time:

A Gameplay/touch: PASS / FAIL / NOT RUN
B First-run: PASS / FAIL / NOT RUN
C Update/offline: PASS / FAIL / NOT RUN
D Backup round-trip: PASS / FAIL / NOT RUN
E Private letter: PASS / FAIL / NOT RUN (do not include its text)
F Interruption/quota: PASS / FAIL / NOT REPRODUCIBLE / NOT RUN

Failures:
- Exact step:
- What happened:
- Expected:
- Screenshot/video attached? (ensure no private letter text is visible)

Backup preserved safely: YES / NO
```

## P0 closure rule

Do not close #4, #5, #140, #151, #156 or #157 merely because CI is green. Close each only when its relevant installed-device and owner-only evidence is recorded. A genuine quota/OS interruption case that cannot be safely reproduced should remain explicitly documented as a limitation rather than being marked passed.
