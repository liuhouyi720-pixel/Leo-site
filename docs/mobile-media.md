# Media manager

Use the existing private Website Studio connection to add photos from your phone. Notion holds the writing, order, captions and cover choice. The private Vercel Blob store holds the final JPEGs. Saving in Studio never publishes a change.

## One-time setup

1. Follow [Publish from Notion](notion-cms.md) for the two private Notion sources, GitHub owner login, Node 24 and the connected **private** Blob store. Use an isolated preview project or branch configuration, disposable Notion sources and separate private storage for testing. Never point the test deployment at the live store or live Notion sources. If a separate free test store is unavailable, use the local browser suite.
2. Add a **Text** property named **Media** to each source. Leave it empty and hide it in everyday views. Studio manages its JSON contents. The existing integration needs Read content and Update content. The schema change is manual and does not require changing any template or reimporting existing files. Without this property, old entries still preview and publish and the manager can upload to the library, but saving associations is disabled.
3. Set the existing server-only variables for this environment. Match `CMS_ORIGIN` and the GitHub OAuth callback to the exact trusted HTTPS origin. For connected private Blob storage, verify that Vercel supplies `BLOB_STORE_ID`, `BLOB_WEBHOOK_PUBLIC_KEY` and runtime OIDC credentials. Older connections with only a server-side `BLOB_READ_WRITE_TOKEN` also work. Never use a public store or expose a read-write token to the browser. No webhook endpoint, service worker, new database, API subscription or scheduled job is needed.
4. Optionally set the limits below before building the preview. Settings are positive decimal integers. Invalid values stop the affected operation. Existing published photos are not resized by later changes.

| Server variable | Default | Maximum | Purpose |
| --- | ---: | ---: | --- |
| CMS_STORAGE_BYTES | 750000000 | 1000000000 | Estimated store budget for new photos, staged Notion assets and snapshots |
| CMS_UPLOAD_BYTES | 2000000 | 2000000 | Hard limit per compressed Studio upload |
| CMS_BATCH_LIMIT | 10 | 10 | Photos per selection in the phone picker |

## Publish from iPhone

1. Create a draft in Website Studio in Notion. Open its **Preview** link and tap **Manage photos**, or open `/studio` in Safari, sign in as the GitHub owner and choose the entry. For a shortcut, use **Share → Add to Home Screen** on `/studio`. The shortcut launches the private manager. Sign in again if prompted. Sessions expire after eight hours. Keep the tab open during upload.
2. Choose **Blog** for up to 1600 pixels on the long edge and a 300–500 KB target, or **Gallery** for up to 2400 pixels and a 500 KB–1 MB target. Tap **Add photos** and choose several photos. Each one is decoded and compressed on the device before upload. Small or simple photos can be below the target range. Small images retain their dimensions. Transparency is flattened on white. Originals stay on your device.
3. JPEG, PNG and WebP work with a compatible browser. HEIC and HEIF require native decoding or iOS conversion. If decoding fails, use Photos → Share → Options → Most Compatible when available, or export a JPEG copy and select that. The app never falls back to sending original bytes. If Safari reloads under memory pressure, use smaller batches.
4. Tap an existing library tile to add or remove it. Use the arrows to change order and enter captions of up to 300 characters. Each entry can use different captions for the same file. Keep the combined number of Studio photos, Notion Cover files and Notion image blocks at or below ten.
5. For writing, tap **Cover** on one photo to override the Notion Cover in the preview. This leaves the original Notion field intact. Without an explicit cover, the reader uses its existing first-photo behavior. Other Studio photos appear after the text. To position one in the text, put `[[photo:1]]` alone in a Notion paragraph for the first non-cover Studio photo, `[[photo:2]]` for the next, and so on. Use each number once. Check markers after reordering. The reader hides duplicate appearances of the cover. Gallery photos follow existing Notion photos in the selected order.
6. Tap **Save to draft**, then **Preview**. Review captions and placement before **Publish** or **Update**. The current published snapshot stays live until approval. Editing an already published entry uses the same process. Rollback and unpublish continue to work in preview.

## Recovery and usage

The site counts the objects in the connected store, including old versions, the library, archived photos and interrupted uploads. The manager warns near 80% and checks space before issuing uploads. The estimate excludes other stores and cannot guarantee Hobby capacity. Concurrent non-Studio operations, catalog growth, API operations, function time and transfer also count. Check the Vercel Usage screen and leave room for publishing. There is no automatic plan upgrade.

- **Retry** repeats compression and checks for an existing object by SHA-256. The same final bytes reuse the same photo. Different presets or browser encoders can produce different bytes. Dismiss an unsupported photo before saving the rest.
- If a connection drops, reopen Studio and tap **Recover interrupted photo**. Missing uploads can be selected again. Expired empty reservations are pruned on later uploads. Failed verification leaves the object private and unavailable for attachment. If a rejected object persists, review the private store and backups before any manual cleanup.
- **Manage → Archive** hides a library item. **View archive → Manage → Restore** brings it back. Removing a photo from a draft only removes that association. Neither action frees space or breaks existing entries. The app never deletes files. A photo used by any live entry remains publicly accessible until every such reference is unpublished or replaced.
- Save before leaving the page. Pending captions and order live only in memory. If a save fails, retry or reload to check the Notion field. The server checks the previous photo list before writing only Media. Notion has no conditional page update here, so avoid simultaneous edits in different tabs.
- The private index is `cms/library.json`. Conditional writes reserve upload sizes and record verified dimensions. The official SDK issues short-lived, single-path PUT permissions for `cms/mobile/<sha256>.jpg` without overwrite or random suffixes. After upload the owner requests verification. The server reads the private object and checks its MIME type, length, digest, JPEG structure, metadata, full decode and preset dimensions. A verified JPEG serves all display sizes. Older Notion files keep their original WebP variant workflow.
- Back up the complete private store and the two Notion sources before maintenance. Preserve the index, all referenced mobile JPEGs, all Notion assets, drafts, unpublished entries, current and rollback snapshots. The portable export includes only **live** content and resolves mobile JPEGs as well as WebP files. It is insufficient for disaster recovery.

## Verification

From Web, use Node 24 and run `npm ci`, `npm test`, `npm run lint`, and `npm run build`. With Python Playwright, Chromium and Pillow installed, run `python3 tests/browser.py`. The suite uses a local Next.js production build, fake credentials, simulated GitHub, Notion and Blob services, temporary files, and browser interception of direct PUTs. No live account is required.

Before production review, run these checks on a physical iPhone using an isolated HTTPS preview with test-only credentials. Chromium touch emulation cannot verify native Safari, iOS image conversion or Home Screen authentication.

- Record the iOS version. Open Safari, complete GitHub login, add Studio to the Home Screen and reopen it. Check the safe areas, photo picker, keyboard, captions and bottom buttons.
- Select a rotated camera photo, an HEIC, a PNG screenshot, a WebP and a small image. Check both presets, correct orientation, fallback instructions, upload progress and dimensions under **Manage**. Inspect the resulting test JPEGs for metadata and file size.
- Interrupt connectivity, retry and reopen the library. Check duplicates, recovery, archive and restore. Use a low storage limit on the test deployment to verify warnings and refusal.
- Save cover and inline photos on a test article and ordered photos on a test gallery. Check that an anonymous browser receives 404 for draft media. Explicitly publish only disposable test entries on the isolated site, then update, roll back and unpublish. Check anonymous visibility after each action.
