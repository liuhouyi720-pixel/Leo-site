# Publish from Notion

## Daily phone workflow

1. In the Notion app, create an entry using one of the templates below. Fill in Title. Write in the page body and upload images directly. Wait for uploads to finish.
2. Tap **Preview**. Use the same browser each time. If the in-app browser blocks GitHub, open the link in Safari or Chrome. Sign in with the owner account when prompted. Sessions last eight hours.
3. Check the page, including captions and the full-screen photo viewer. Return to Notion to edit, then tap **Refresh** in the preview. Edited content stays private until you approve it.
4. Tap **Publish** or **Update**. Wait for success and tap **View live**. Publishing takes effect immediately. The Date field controls display and sorting, not scheduling.
5. **Unpublish** removes the entry from live listings, article routes and public media access. **Roll back** makes the preceding publication live again, including from an unpublished state. It swaps two saved versions. Your Notion text stays unchanged. Preview continues to show the Notion draft.

Use the website controls for all publication changes. Manually changing Status, moving a page, or deleting it in Notion does not take a publication offline. Unpublish before archiving or disconnecting an entry. Anyone who has already downloaded a public photo can retain their copy.

## One-time owner setup

Start on a trusted, protected preview deployment using synthetic text and a disposable photo. Use separate test and production credentials, data sources and private storage. Never connect production secrets to an untrusted branch. Avoid putting secrets in Notion content, Git, browser variables or chat.

### 1. Create two private Notion databases

Name them **Blog and Essays** and **Photography and Gallery**. Give both data sources the same properties with the exact spelling and types below. All columns must exist. Only Title needs typing for every entry.

| Property | Notion type | Usage |
| --- | --- | --- |
| Title | Title | Up to 180 characters |
| Status | Select | Add Draft and Published, default Draft. The website writes this field |
| Category | Select | Optional, e.g. Essay, Note, Travel |
| Cover | Files & media | Optional direct upload. One for an essay, multiple for a gallery |
| Summary | Text | Optional lead or caption, up to 600 characters |
| Slug | Text | Leave blank to derive from title and page ID. Optional lowercase ASCII words with single hyphens. Fixed after publication |
| Date | Date | Leave blank for the first publication day in UTC |
| Preview | Formula | Use the formula below with the matching deployment origin |

```text
link("Preview", "https://YOUR-DOMAIN/preview/" + replaceAll(id(), "-", ""))
```

Pin Preview and Status near the top of the mobile page layout. Keep the databases private. Create an internal integration in Notion with **Read content** and **Update content**. Connect it only to these two databases using their Connections menus. Copy each **data source ID** from the data source settings. If necessary, use the [Retrieve a database API](https://developers.notion.com/reference/retrieve-a-database) and take the appropriate ID in `data_sources`. A view ID or database ID is different.

### Reusable mobile templates

In each database choose the menu beside New, create a template, and set its properties. These are starter layouts. Remove any prompts before publishing.

| Template | Database and defaults | Page body |
| --- | --- | --- |
| Essay | Blog and Essays, Draft, Essay | Opening paragraph, Heading 1, paragraphs, quote, captioned image, closing paragraph |
| Quick post | Blog and Essays, Draft, Note | A sentence or two and an uploaded photo. The first image becomes the cover if Cover is empty |
| Photo set | Photography and Gallery, Draft, Travel | Add one or more Image blocks with captions. Optional plain paragraphs supply a shared caption. Cover uploads also appear as photos |

Use direct JPEG, PNG, WebP or AVIF uploads. On iPhone use Most Compatible or export JPEG if the original is HEIC. Avoid external embeds. Essays support paragraphs, three heading levels, nested lists, quotes, inline formatting, web and email links, code, tables, dividers and images. Unsupported blocks stop review. Use no more than 500 blocks, eight nested levels, ten images, 16 MB and 52 megapixels per input, and 300 KB of normalized text and metadata per post. A gallery uses the existing gallery route, without separate detail URLs.

### 2. Configure Vercel and GitHub

Keep the same project, repository, production domain and Hobby plan. Check **Root Directory** is `Web`, framework Next.js, Node 24, default Next.js build and output, and Node functions with Fluid Compute available for the 300-second preview and publish limit. No cron or build hook is needed.

Create a **private** Vercel Blob store dedicated to the site and connect it to the appropriate environment. Check the plan and available quotas first. If the private store or function settings require payment, stop. Never substitute a public store. For testing, use a separate private store if free capacity permits, or test locally with a fresh private store before designating it for production. Do not use the live catalog for tests.

Create a GitHub OAuth App with the site origin as homepage and `https://YOUR-DOMAIN/api/cms/callback` as authorization callback. Use a stable branch URL and separate OAuth app for testing. No repository scope is requested. Get the owner's numeric ID from the `id` field of `https://api.github.com/users/YOUR-LOGIN`.

Set the following **server-side** variables in Vercel for the matching environment. For local testing use ignored `Web/.env.local` with `http://localhost:3000` and a matching callback.

| Setting | Value |
| --- | --- |
| CMS_ORIGIN | Exact HTTPS site origin where the link opens, without a path |
| CMS_OWNER_ID | Numeric GitHub account ID |
| CMS_GITHUB_CLIENT_ID | OAuth App client ID |
| CMS_GITHUB_CLIENT_SECRET | OAuth App secret |
| CMS_SECRET | Independent random session secret, e.g. output of `openssl rand -hex 32`. Rotate to invalidate sessions |
| NOTION_TOKEN | Internal integration token |
| NOTION_ARTICLES_ID | Blog and Essays data source ID |
| NOTION_GALLERY_ID | Photography and Gallery data source ID |
| BLOB_READ_WRITE_TOKEN | Connected private store credential |

Apply settings with a fresh **preview** deployment. Test before approving the one-time production deployment. Routine publishing uses no deployments.

### 3. Live acceptance check

Use the phone and a signed-out browser. Check both templates with disposable content. Confirm the preview requires GitHub, a different account is denied, signed-out requests for the draft photo return 404 and the entry is absent on the public side of the test site. Publish and check the actual public URL, home list, essay reader or gallery and Status, Date and Slug in Notion. Change the text, confirm the live copy stays unchanged, and try publishing from a stale preview. Refresh, update, roll back and unpublish. Check the route and photo disappear in a fresh browser. Check older translated articles, photo sources and projects. Never test with confidential material.

## Data integrity, cost and recovery

The owner preview reads only entries under the two configured data sources. The SDK paginates block children and retries throttled requests. The server escapes rich text, compresses and strips image metadata with Sharp, and stages private WebP variants at up to 640 and 1920 pixels. A preview can consume storage. SHA-256 paths deduplicate images. Public media requests check the current publication catalog. The same file shared by two entries remains visible if either is live.

Publishing reads the entry again and verifies its normalized content hash against the preview. Immutable snapshots and required images are checked before activation. A conditional Blob write reserves the catalog while readers still see the previous version. The server updates Notion and conditionally swaps the catalog, then revalidates site paths. Public routes read current snapshots without fetching Notion. Competing submissions must refresh.

Blob and Notion cannot share an atomic transaction. If interrupted, check **View live** and refresh. A reservation expires after 330 seconds. A failed activation attempts to restore Status. Generated Date and Slug may remain filled. If the function was killed mid-write, reconcile the Notion Status with the live site before retrying. The Blob catalog determines visibility. Keep a backup and avoid editing it by hand.

The app stops new asset writes above a projected 750 MB of store contents and caps the publication catalog at 512 KB. These are application safeguards, not a guarantee of free capacity. Concurrent previews, other stores, operations, transfer and function usage also count. Check current [Vercel Blob usage and pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing) and the account Usage screen. Private reads and uncached media trade bandwidth for access control. High traffic may exhaust Hobby limits. No paid service or automatic upgrade is configured.

Old snapshots and abandoned preview photos remain private. Before cleanup, export and back up the store. Pause publishing. Preserve `cms/catalog.json`, every current and previous snapshot, including unpublished entries, and both WebP variants of every image they reference. Only remove verified unreferenced objects after review. Reopen previews afterward.

### Portable export

From Web with Node 24, dependencies installed and the private store token set in your shell, run `npm run export:cms -- /absolute/new/directory`. The directory must be new and outside Web. The default is the ignored repository-level cms-export directory. The command verifies hashes and saves active CMS entries in published.json with HTML, dates, categories, slugs, captions and relative paths to full-size WebP files in media/. Keep this separate from source control. Original uploads remain in Notion. This export excludes drafts, rollback history and legacy files.

### Legacy migration

The initial transition keeps all 11 local essays, their translations, and 21 enabled photos in place. Git retains the original Markdown, JSON, assets, dates, metadata, captions, source links and routes. CMS posts appear alongside them. Existing article IDs are reserved. No bulk import, publication or deletion is performed.

For a future opt-in migration, first inventory each article ID, language, date and asset hash and each gallery source and caption. Map each to one Notion page ID in a private checklist. Import copies as drafts only after approval. Compare previews against the existing desktop and phone pages, including translated URLs, wide photos and source links. Keep entries with unsupported metadata in Git. Before activating a migrated entry, implement a reviewed one-to-one mapping that replaces exactly its legacy item while live and preserves the original slug. Do not work around the reservation with a second slug. Keep the originals and verify rollback and redirects before considering retirement.
