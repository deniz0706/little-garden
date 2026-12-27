# Little Garden owner handoff

## Before release

The developer replaces only the two placeholders in `garden-letters.js` with their own wording. Keep plain strings and preserve newlines. Bump the cache version in `sw.js` with each content release. The bundled file is readable in source and offline caches. The meadow gate protects the surprise in the player UI. Do not include unrelated personal information, secrets, screenshots or copied text in test evidence.

There is no recipient editor or reset. Old device drafts stay untouched and never override the bundle. A JSON backup carries progress and letter-opened status, never the message bodies. Preserve the existing installation and take a garden backup before updates.

## Install the gift

1. Publish the intended `main` revision through the GitHub Pages Actions workflow and wait for deployment to succeed.
2. Open https://deniz0706.github.io/little-garden/ while online on the target device.
3. Let the page finish loading once so the service worker can install and cache the app shell.
4. Install it:
   - **Android / Chrome:** use the in-app install entry when the browser offers it, or Chrome's install option.
   - **iPhone / iPad:** open the page in Safari, tap Share, then **Add to Home Screen**.
5. Launch the installed app and confirm the garden, HUD and touch controls render.

## Verify the gift

- [ ] Open Posta with a fresh profile. Confirm only the welcome appears. Check keyboard and touch dismissal and rereading.
- [ ] Verify that the sixth discovery reveals the second letter. Reopen offline and repeat on another profile with the same build and progress.
- [ ] Check that importing earlier progress locks the second letter again. Verify both message bodies are absent from exported JSON.
- [ ] Reconnect a previous install, return to the foreground and use Güncelle. Check inventory, progress, backups and offline launch without uninstalling or clearing data.
- [ ] Record exact build and hardware results with the [device runbook](P0_DEVICE_ACCEPTANCE_RUNBOOK.md). Keep wording out of reports.
