# Little Garden P0 Acceptance Matrix

## Maturity branch · runtime fb7f7ad

53 active workflow test scripts passed locally plus test_shell and a WebKit repeat of test_world_journey. Reproduce with .github/workflows/validate.yml on localhost port 4173. Older evidence below describes the corresponding historical version only.

| Tracking | Additional evidence in scripts/test_*.mjs |
|---|---|
| #210 #152 #4 | renewable simulates three orders, repeat net and resource exhaustion. purchase_rejections proves recovery cannot stack across reload. economy_progression checks the six balances, unlock and JSON transfer. |
| #156 #5 | mailbox_letter, private_letter, offline_pwa, browser_gameplay and world_journey check placeholders, gate and reread, offline before/after unlock, ignored drafts, blocked storage and export. |
| #209 #151 #212 | shell enforces the exact atomic request set and reload mode. worker_update simulates a broken release and reconnect. read_abort and save_queue exercise missing/stale mirrors, abort after request success, retry and successful repair. |
| #174 #187 #211 | cat_motion compares 10/24/30/60/90/120 Hz, angles, clip transitions, rest and preferences. atlas_contract checks paired passes, frame rectangles, anchor transform and failure. pose_preview draws all ten clips. The follow-up pixel test samples 16 headings × 12 stride phases for detached paws (#214). |
| #154 #155 #157 | feedback verifies distinct commands and static mode. world_journey checks touch and undo effects. pose_preview checks controls at 390×844 and 920×1400 in both orientations. session recorded 5.8 ms p95 synchronous work, 106 listeners and 632 nodes before/after, heap 2.27 to 2.49 MB after GC across 1,200 frames with 63 props and 15 planted beds. |

These are browser probes, not hardware FPS or battery estimates. Keep installed-device and owner rows open. Apply the current [handoff instructions](OWNER_HANDOFF.md) in place of any earlier device-local letter guidance.

## PR #208 integration evidence

Code revision c9170cd passed [61 workflow steps](https://github.com/deniz0706/little-garden/actions/runs/51953710569). Local coverage comprises 47 active scripts plus the WebKit repeat of the mobile journey. Workflow steps include setup and cleanup. All rows below refer to the branch. For scripts, expand each name to `scripts/test_NAME.mjs`.

| Scope | Reproduce with | Expected result |
|---|---|---|
| #140 #145 #146 #147 #142 | onboarding, growth, economy_progression, meadow_gate_unlock, collection_milestone_rewards | New garden reaches three extra beds through six discoveries. No double claim or repeated watering bonus. |
| #143 #150 #152 | garden_design, placement, decoration_transactions, decoration_move, world_occupancy, purchase_rejections | Invalid actions preserve stock. Cancel, swap, return and undo preserve access and ownership. |
| #141 #144 #148 #149 | garden_life, ambient_moments, cat_companions, cat_rain_shelter, cat_target_navigation | Visitors, combinations, rest and routes respect available cells and weather. |
| #151 #156 | save_queue, save_sanitization, backup_compatibility, browser_storage_failures, private_letter, world_journey | Detached writes, protected unknown records, legacy import, local-only texts and JSON round trip. |
| #4 #5 #157 | offline_pwa, worker_update, browser_gameplay | Cold launch offline, failed shell install, recovery and refresh into the new version. |
| #154 #174 #187 | camera_bounds, gestures, projection, isometric_rendering, reduced_motion, dialog_accessibility, world_journey | Pan, pinch, reset, hit testing, depth order, keyboard and touch cancellation. Run world_journey again with GARDEN_BROWSER=webkit. |
| #155 | session | Check listener and DOM counts around 1,200 simulated frames with 63 decorations and 15 planted cells. |

Local Chromium sample for session recorded 107 listeners and 669 nodes before and after, heap after GC 2.23 → 2.44 MB and 6.5 ms p95 synchronous frame work. This measures CPU work in the test harness. It does not establish screen FPS, battery cost or sustained memory use on a phone. A separate five-minute development run before the last drag change observed no page exceptions.

**Still pending** — installed iPhone and MatePad runs, real process kills and quota pressure, offline transfer, safe areas, touch comfort, depth during movement, audio lifecycle and private owner handoff. Use the [device runbook](P0_DEVICE_ACCEPTANCE_RUNBOOK.md) with the actual deployed commit.

## Earlier main snapshot

> Snapshot: 2026-12-25, based on the then-current `main` source and linked GitHub evidence.
>
> This is a personal gift, not a public-release product. The matrix separates implementation, automated validation, physical-device acceptance and owner-only handoff. A green workflow never substitutes for a real-device test. The step-by-step device procedure is in [P0_DEVICE_ACCEPTANCE_RUNBOOK.md](P0_DEVICE_ACCEPTANCE_RUNBOOK.md).

## Status vocabulary

- **Implemented**: behavior exists in current `main`.
- **Automated**: a reproducible unit/browser regression exists and its cited workflow passed.
- **Device pending**: requires a real installed phone/tablet or a genuine OS/browser storage condition. Do not infer this from Chromium emulation.
- **Owner action**: requires the owner to configure private content locally. Do not ask for the actual letter text or commit it.

## P0 workstreams

| Workstream | Current-main implementation | Automated evidence | Remaining exit gate |
|---|---|---|---|
| P0-A valid beds/meadow (#145) | Merged in PR #158. Twelve home beds and three meadow beds share explicit plot rules. | PR #158 validation and subsequent placement/gameplay regressions. | MatePad test was reported for PR #158; broader final gameplay acceptance is tracked under #4. |
| P0-B garden loop (#4) | Prepare, plant, water/rain, elapsed growth, harvest, seeds/shop, decorations, collection and meadow progression are implemented. | Mobile Chromium end-to-end gameplay, repeated-tap protection, reload/growth, economy and backup round-trip are in the current validation workflow. | Retest the current merged build on an installed phone/tablet, including complete HUD/shop and the full loop. |
| P0-C companion basics | Cat naming, roaming, petting, flower visits, rest/shelter, bed/yarn/bowl and butterfly behavior are in current main. No care meters or absence penalties. | Cat interaction, discovery, navigation, reload and weather tests are part of the current validation suite. | Physical touch/camera acceptance remains part of #4. Ambient visitor reactions beyond the existing baseline are P1, not a P0 release blocker. |
| P0-D world/time/weather | Compact garden, isometric camera, four daily weather states, rain watering, local-time ambience and derived meadow gate are implemented. | Projection, gesture, deterministic clock/weather and meadow tests passed in the current-main validation history. | No season simulation is approved. Final day/night visual judgment is not a reason to start art work. |
| P0-E economy/progression (#147) | One currency (Yaprak), six species, bounded one-time rewards and six-species meadow unlock. | Fresh-save progression to six species, reload after harvest, exact balances, three meadow beds and fresh-profile backup restore passed in Validation #289. | Issue #147 is closed. |
| P0-F personal letter (#156) | Mailbox reveal/reread and local-only letter editor. Private text is not part of game save or JSON backup; rendering uses text content, not HTML injection. | Private-letter unit/browser checks cover local storage, blocked-storage fallback, backup exclusion, safe rendering and offline mailbox behavior. | Owner must enter the final wording on the intended device. Installed-device handoff remains pending. |
| P0-G persistence/PWA (#151, #5) | IndexedDB, legacy migration, serialized writes, newest-valid-snapshot recovery, guarded fallback, validated JSON import/export, rollback on failed restore and app-shell caching are in main. | Current-main integration PR #195 validation passed; PR #200 exact-head validation passed all 51 steps, including storage failure/recovery, backup compatibility and offline PWA tests. | Genuine OS process termination, actual quota/eviction, installed-device migration, clean/update install and real-device backup round-trip remain pending. |
| P0-H first visit (#140) | Cat naming followed by a short dismissible soil → seed onboarding. Dismissal is separate from game save; first planted flower points the player toward the mailbox. | Onboarding unit and mobile-browser tests verify order, wrong early seed selection, progression, dismissal/reload and returning-player suppression. Mailbox tap and same-device offline letter opening are covered by browser tests. | Confirm first-run clarity and mailbox discoverability on the installed phone/tablet. |
| P0-J collection (#142) | Six flower states, selected memorable cat/world discoveries and bounded one-time reward claims. | Save/reload and backup/replay protections; fresh-save six-flower route. | Issue #142 is closed. Do not turn every ambient animation into a collectible. |
| P0-K decoration placement (#143) | Shared occupancy validator, valid/invalid preview, move/cancel/remove, inventory return, protected interaction zones and ground-anchor/depth rules are implemented. | Placement transactions, repeated taps, pointer cancellation, projection/touch targets and reload coverage passed in the current validation suite. | Installed-device placement/touch acceptance and larger-count/long-session profiling remain open. |

### Priority correction

The roadmap heading P0-I previously pointed to issue #141, whose actual issue is labeled **P1**. Ambient birds, pollinators and fireflies are optional atmosphere, not a blocker for the core personal-gift P0. Keep that work bounded and procedural. Cat reactions to those visitors are also tracked under P1 #148/#149.

## P0 reliability and handoff gates

| Issue | Current status | Evidence / remaining work |
|---|---|---|
| #151 save integrity | Code and automated recovery tests implemented. | Validation covers serialized transactions, abort/error paths, newest-valid fallback, failed-import rollback, malformed/legacy/large backups and reload recovery. Still needs genuine OS process kill, real storage quota/eviction and installed-device migration/restore. |
| #156 letter privacy and handoff | Privacy behavior implemented and automated-tested. | Letter remains device-local, outside saves/backups and diagnostics. Still needs owner-side final local wording and installed-device/offline handoff check. |
| #157 QA matrix | This document is the consolidated P0 matrix; keep the issue as the evidence index. | Every row must continue to distinguish implementation, automation, manual checks and physical-device acceptance. |
| #4 gameplay acceptance | Automated gameplay baseline is present. | User-reported device findings from the earlier integration test were addressed in merged PRs #191/#192/#198; the fixed current build still needs a fresh physical-device retest. |
| #5 PWA continuity | Offline cold launch/reload and backup compatibility have automated coverage. | Real installed-device clean install, update install, offline launch and backup transfer remain. |

## Rendering defects reported on a physical device

The earlier device test of integration PR #172 reported four functional/rendering failures: translucent placed decorations, cat drawing below prepared soil, missing directional cat locomotion, and Canvas ghosting after tool selection/panning. These reports must not be erased by CI success.

- PR #191 merged Canvas backing-store clearing, decoration render-state isolation and zero-coordinate cat-navigation fixes.
- PR #192 and follow-up PR #198 merged the shared ground-depth/occlusion contract and split rendering for tall world props.
- Directional cat locomotion remains a final-art-phase item; do not reopen sprite/animation production as a P0 requirement.
- The current merged build needs a new physical-device pass. The prior failed result remains historical evidence, not current acceptance.

## P0 security decision: no hosted PR previews

The former PR preview workflow deployed executable PR code under the production GitHub Pages origin. Different URL paths shared IndexedDB/localStorage and service-worker origin storage.

- PR #201 deleted `.github/workflows/pr-preview.yml` and was merged.
- PR #200 bumped the production service-worker namespace to `little-garden-v31` and was merged.
- The production Pages deployment after both merges succeeded: [run #125](https://github.com/deniz0706/little-garden/actions/runs/51816575505).
- The production Pages workflow uploads the repository root; the PR preview workflow is absent from main.
- Issue #199 was closed as **not planned** because this is a personal gift and a hosted PR preview service is unnecessary. CI validates PR branches with local Chromium/Playwright instead. This is a deliberate removal of the preview feature, not a claim that previews were moved to a separate origin.

## Verified automation baseline

- [PR #195 current-main integration validation](https://github.com/deniz0706/little-garden/actions/runs/51779139408) succeeded.
- [PR #200 exact-head validation](https://github.com/deniz0706/little-garden/actions/runs/51781626689) passed all 51 steps.
- [PR #201 exact-head validation](https://github.com/deniz0706/little-garden/actions/runs/51786822034) succeeded.
- [Production Pages deployment after merges](https://github.com/deniz0706/little-garden/actions/runs/51816575505) succeeded.

These runs collectively establish the automated code baseline and the security/cache changes. They do not establish physical-device acceptance or owner-side letter configuration.

## Remaining P0 exit checklist

- [ ] Current merged build: installed-device first-run, cat naming, first planting, mailbox discovery and returning-player behavior.
- [ ] Current merged build: touch gameplay loop, watering/growth/reload/harvest, shop, collection and decoration place/move/remove.
- [ ] Current merged build: cat interaction and camera pan/pinch without blocked controls or visual artifacts.
- [ ] Installed PWA: update from the previously installed build to cache v31 without losing progress.
- [ ] Installed PWA: offline cold launch and reload after a successful online load.
- [ ] Backup: export on the source device, import on a fresh profile/device, compare garden state exactly.
- [ ] Storage: record actual-device behavior after app termination/relaunch and under genuine storage pressure where the OS/browser exposes it.
- [ ] Letter: owner enters final private wording locally, opens/rereads it offline, and confirms it never appears in a JSON backup.
- [ ] Update #4, #5, #140, #151, #156 and #157 with the actual device/browser/OS and pass/fail evidence.

## Explicitly not P0

- Hosted PR previews (permanently disabled; #199 closed as not planned).
- Separate-origin preview hosting.
- Ambient visitor variety and visitor-specific cat reactions (#141/#148/#149).
- Season simulation (#144); scope remains unapproved.
- Larger-world expansion, new currency, care meters, streaks, chores or grind.
- Production sprites, terrain/autotile, final cat animation, art polish and 2.5D visual production. All remain deferred to the final visual phase.


## G0 repository-side evidence refresh (2026-12-25)

- [x] Static current-main map/occupancy/cat/pond/weather/persistence audit recorded in `DESIGN_TO_CODE_AUDIT.md`.
- [x] Current implementation PR states reconciled: #158, #160, #164, #191, #192, #194, #195, #198, #200, #201 and #203 are merged.
- [x] Full 54-step validation passed on documentation-only PR #204, based on current `main`: [run #51819941758](https://github.com/deniz0706/little-garden/actions/runs/51819941758).
- [x] Current production Pages deployment succeeded: [run #51820267917](https://github.com/deniz0706/little-garden/actions/runs/51820267917).

**Still open:** physical phone/tablet screenshots at normal and zoomed camera positions; 12+3 bed composition, pond shoreline, access and touch-target review; current-build installed-device gameplay and camera observations. Browser/desktop validation is not a substitute. P0 issue closure remains blocked on its respective installed-device and owner-only evidence.


## Latest current-main-based documentation validation (25 Dec 2026)

- [x] PR #204 exact head passed all 54 Little Garden Validation workflow steps: [run #51819941758](https://github.com/deniz0706/little-garden/actions/runs/51819941758).
- [x] The PR branch is 10 commits ahead and 0 behind current `main`; its eight-file diff is documentation-only.
- [x] The current production Pages deployment succeeded in [run #51820267917](https://github.com/deniz0706/little-garden/actions/runs/51820267917).
- [ ] Physical phone/tablet checks remain open. In particular, the current installed build has not yet been re-accepted after the earlier rendering/interaction failures.
