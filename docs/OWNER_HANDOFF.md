# Little Garden owner handoff

### Optional meadow note in #208

On the intended device and in the intended browser or installed app, open **Posta**, edit the letter and expand **Çayır açılınca gösterilecek yerel not**. Use **Yalnızca notu kaydet** separately. Saving an empty note deletes it. It appears in the mailbox after all six flowers are discovered. Leaving it empty adds no prompt. The letter reset control only resets the letter.

Both texts depend on local site storage. Clearing it can erase them. A garden export or transfer cannot recover them. Verify offline in the target app without recording the screen.

This checklist is for the final personal handoff on the intended phone or tablet. It contains no private letter wording. Configure the actual letter only inside the app on the device that will be used.

## Important storage boundaries

- Garden progress is stored locally in IndexedDB, with localStorage recovery/migration support.
- The custom letter is stored separately in that browser's localStorage. It is not uploaded to a server or synced between devices.
- JSON game backups include game progress and the cat name, but deliberately exclude the custom letter text.
- Restoring a JSON backup does not restore a custom letter. The letter remains on the device where it was entered.
- Clearing site data, removing the installed app, or using a different browser/device can remove or leave behind the local letter. Do not clear browser/site data or uninstall after configuring it unless the letter has been copied somewhere safe outside the game.
- No encryption, cloud backup or cross-device recovery is claimed. Do not put the private wording in source files, issues, pull requests, test fixtures, screenshots or JSON backups.

## Install the gift

1. Publish the intended `main` revision through the GitHub Pages Actions workflow and wait for deployment to succeed.
2. Open https://deniz0706.github.io/little-garden/ while online on the target device.
3. Let the page finish loading once so the service worker can install and cache the app shell.
4. Install it:
   - **Android / Chrome:** use the in-app install entry when the browser offers it, or Chrome's install option.
   - **iPhone / iPad:** open the page in Safari, tap Share, then **Add to Home Screen**.
5. Launch the installed app and confirm the garden, HUD and touch controls render.

## Configure the private letter locally

1. Open the mailbox in the garden.
2. Choose **Mektubu kişiselleştir**.
3. Enter the final wording directly on this device and save.
4. Close the letter, reopen the mailbox and confirm the text is still present and readable.
5. Reopen the editor and confirm it can be edited again.
6. If the default letter is preferred, use the editor's reset-to-default action instead.

Do not paste the wording into GitHub or a game backup. The editor is local-only; if the gift is moved to another device/browser, enter the letter again there.

## Verify persistence, offline launch and updates

- Plant a flower or make another small change, close/reopen the app, and confirm progress remains.
- After the first successful online load and service-worker activation, enable airplane mode and cold-launch the installed app. Confirm the garden and HUD render; then reload once while still offline.
- Publish a later app update, open the installed app while online and reload it. Confirm the new interface loads and the existing garden progress remains.
- Reopen the mailbox after the update and confirm the locally stored letter is still present on the same device.
- Do not use uninstall/reinstall as an update test after configuring the letter; that can remove browser-local data.

## Final owner checklist

- [ ] GitHub Pages deployment succeeded for the intended revision.
- [ ] The target phone/tablet completed one online launch and PWA installation.
- [ ] The garden can be opened from its home-screen icon.
- [ ] Cat naming, touch pan/zoom and the first planting flow work on the target device.
- [ ] The private letter was entered locally, saved, closed and reopened successfully.
- [ ] Garden progress survives a normal close/reopen.
- [ ] Offline cold launch and offline reload work after the first online load.
- [ ] An app update/reload preserves garden progress and the same-device letter.
- [ ] No private wording was committed, attached to GitHub, placed in screenshots or included in a JSON backup.

A green CI run is not a substitute for the final installed-device checks above. The tablet and phone checks must be recorded separately; do not mark an untested device as accepted.
