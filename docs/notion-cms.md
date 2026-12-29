# Publish from Notion

## Daily phone workflow

1. Open **Favorites → Website Studio** in the Notion iOS or Android app. Choose **Article**, **Short post** or **Photo album** and tap **New** or **+** in that view. If a template picker opens, choose the matching name. Add a title and content. For photos, tap **+ → Image** in the body and wait for uploads to finish. No URL, ID, date or status entry is needed.
2. Tap **Preview** on the entry or beside its title under **Drafts**. If the in-app browser blocks GitHub, open the link in Safari on iOS or Chrome on Android. Use the same browser each time. Sign in with the owner account when prompted. Sessions last eight hours.
3. Check the page, including captions and the full-screen photo viewer. Return to Notion to edit, then tap **Refresh** in the preview. Edited content stays private until you approve it.
4. Tap **Publish** or **Update**. Wait for **Notion synced**, then tap **View live**. In Studio, switch from **Drafts** to **Published** in Writing or Photography. The first publication sets the date in UTC. Updates keep it unless you deliberately choose another date. A future date changes the sort order and does not schedule publication.
5. **Unpublish** takes the entry offline and returns it to Drafts with its date and slug intact. **Roll back** swaps the two saved versions and restores the earlier publication date, including from an unpublished state. Refresh to review the draft again. The text and photos in Notion stay unchanged.

Publishing an article or short post also puts its cover and inline photos in Gallery. Open a photo and tap **Read article** to return to the story. No separate album or repeat publication is needed. If several posts use the same photo, Gallery shows it once with a link to each live post. A separate album can supply its own title and caption. Updating, unpublishing or rolling back a post also updates these links. Photos still used by another live entry remain visible.

Use the website controls for all publication changes. Manually changing Status, moving a page, or deleting it in Notion does not take a publication offline. Unpublish before archiving or disconnecting an entry. Anyone who has already downloaded a public photo can retain their copy.

## One-time owner setup

Start on a trusted, protected preview deployment using synthetic text and a disposable photo. Use separate test and production credentials, data sources and private storage. Never connect production secrets to an untrusted branch. Avoid putting secrets in Notion content, Git, browser variables or chat.

### 1. Connect Website Studio

If Website Studio is in Favorites, open **Setup & sources** there. The two private databases, three templates, filtered lists, shortcuts and formulas are already in place. Use the data source IDs and branch URL on that private page. Skip the rebuild instructions below.

1. As a workspace owner, create an [internal Notion connection](https://developers.notion.com/guides/authorization/overview) in the [developer portal](https://www.notion.so/my-integrations) with **Read content** and **Update content**. Save its token directly in Vercel.
2. Open each source database from **Setup & sources**. Use **••• → Add connections**, choose the connection and confirm. Grant access only to these two databases. Keep public sharing off.
3. In each Studio shortcut's destination view, use the arrow beside **New**. Select **•••** next to the matching [database template](https://www.notion.com/help/database-templates) → **Set as default** → **This view**. Repeat separately for each format. This optional setting saves a tap.
4. On desktop or web, open each database's settings → **Appearance & layout → Customize layout → Heading**. [Pin Preview and Status](https://www.notion.com/help/layouts) in that order. Hide Slug and Edited in the property group, hide empty optional fields and apply the layout to all pages. The list links also work without pinning.
5. For optional [one-tap buttons](https://www.notion.com/help/buttons), type `/button` in Studio. Choose **Add page to**, choose the source and template below or set its two defaults, then add **Open page or URL** targeting the page created by the first action. Save one button per format. Leave Title blank. The three existing links use the native view's New action and require no automation.

#### Rebuild only in a new workspace

Create a private **Website Studio** page and a **Setup & sources** subpage. Add two full-page databases under the subpage, **Blog and Essays** and **Photography and Gallery**. Use the following schema in both. Title is the only field to type for every entry.

| Property | Notion type | Usage |
| --- | --- | --- |
| Title | Title | Up to 180 characters |
| Status | Select | Add Draft and Published, default Draft. The website writes this field |
| Category | Select | Essay or Note for writing, Album for photography |
| Cover | Files & media | Optional direct upload. One for an essay, multiple for a gallery |
| Summary | Text | Optional lead or caption, up to 600 characters |
| Slug | Text | Leave blank to derive from title and page ID. Optional lowercase ASCII words with single hyphens. Fixed after publication |
| Date | Date | Leave blank for the first publication day in UTC |
| Preview | Formula | Use the formula below with the matching deployment origin |
| Edited | Last edited time | Optional for the server. Used for sorting drafts |

```text
link("Preview", "https://YOUR-DOMAIN/preview/" + replaceAll(id(), "-", ""))
```

Use the stable branch alias during testing. Match the origin exactly to `CMS_ORIGIN`. The formula strips dashes from the current page ID and makes a fresh link for every new page. The website authenticates the owner and checks the source. The link contains no credentials. Copy each **data source ID** from its settings or use [Retrieve a database](https://developers.notion.com/reference/retrieve-a-database) and read `data_sources`. A view ID or database ID is different.

#### Templates, shortcuts and lists

In each database use **New → New template**. Set the two properties below and leave the body empty. The last column describes what to add when writing. Leave Slug, Date, Summary and Cover empty.

| Template | Database and defaults | Page body |
| --- | --- | --- |
| Article | Blog and Essays, Draft, Essay | Paragraphs with optional headings, quotes and captioned images |
| Short post | Blog and Essays, Draft, Note | A sentence or two and an optional photo. The first image becomes the cover when Cover is empty |
| Photo album | Photography and Gallery, Draft, Album | Add one or more Image blocks with captions. Optional plain paragraphs supply a shared caption. Cover uploads also appear as photos |

1. Make a list view per template in its source database. Give it the template name. Filter by **Status = Draft AND Category = the template category**. Show Title and Preview. Use **Copy link to view** for each and stack the links at the top of Studio.
2. Below the shortcuts, add a **Writing** heading. Use `/linked` to show Blog and Essays as a list. Name the tab **Drafts**. Filter by **Status = Draft OR Status is empty** and sort by Edited descending. Show Title and Preview.
3. Add a **Published** list tab filtered by **Status = Published** and sorted by Date descending, then Edited descending. Show Title, Date and Preview. A published entry stays here while edits are private.
4. Repeat steps 2–3 under **Photography** with Photography and Gallery. Add Studio to Favorites and complete the connection steps above.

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
| BLOB_STORE_ID | Added when you connect a private Vercel Blob store to the project |

In Vercel, open **Storage → your private Blob store → Projects** and check that the website is connected for **Preview**. Confirm `BLOB_STORE_ID` appears in the project's environment variables. Vercel supplies short-lived credentials automatically through OIDC. Leave `BLOB_WEBHOOK_PUBLIC_KEY` as provided. You do not need to create a token. Existing setups using `BLOB_READ_WRITE_TOKEN` still work.

Scope test settings to the trusted CMS branch and apply them with a fresh **preview** deployment. Test before approving the one-time production deployment. At cutover, use the production OAuth app, server settings and private store. Give the production connection exclusive access to the final databases. Change only the origin in both Preview formulas to match production. This updates all links at once. Routine publishing uses no deployments.

### 3. Live acceptance check

Use the phone and a signed-out browser. Check all three templates with disposable content. Confirm each Preview link has its own 32-character page ID, the preview requires GitHub, a different account is denied, signed-out requests for the draft photo return 404 and the entry is absent on the public side of the test site. Publish and check the actual public URL, home list, essay reader or gallery and Status, Date and Slug in Notion. Change the text, confirm the live copy stays unchanged, and try publishing from a stale preview. Refresh, update, roll back and unpublish. Check the route and photo disappear in a fresh browser. Check older translated articles, photo sources and projects. Never test with confidential material.

## Data integrity, cost and recovery

The owner preview reads only entries under the two configured data sources. The SDK paginates block children and retries throttled requests. The server escapes rich text, compresses and strips image metadata with Sharp, and stages private WebP variants at up to 640 and 1920 pixels. A preview can consume storage. SHA-256 paths deduplicate images. Public media requests check the current publication catalog. The same file shared by two entries remains visible if either is live.

Publishing reads the entry again and verifies its normalized content hash against the preview. Immutable snapshots, required images and source access are checked before activation. A conditional Blob write activates the approved version and locks out other writers. Only then does the server sync Notion, release the lock and revalidate site paths. A rejected activation leaves Notion untouched. Public routes read the catalog without fetching Notion. Competing submissions must refresh.

Blob and Notion cannot share an atomic transaction. The approved version can be visible during the Notion request. If that request fails, a conditional write restores the previous catalog. If a request times out or the server stops mid-write, refresh and check **View live**. The catalog determines visibility. A lock expires after 330 seconds. Recheck the preview before retrying. Repeating **Update** for the same reviewed content syncs the metadata without duplicating the entry or replacing its rollback history. Keep a backup and avoid editing the catalog by hand.

The app stops new asset writes above a projected 750 MB of store contents and caps the publication catalog at 512 KB. These are application safeguards, not a guarantee of free capacity. Concurrent previews, other stores, operations, transfer and function usage also count. Check current [Vercel Blob usage and pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing) and the account Usage screen. Private reads and uncached media trade bandwidth for access control. High traffic may exhaust Hobby limits. No paid service or automatic upgrade is configured.

Old snapshots and abandoned preview photos remain private. Before cleanup, export and back up the store. Pause publishing. Preserve `cms/catalog.json`, every current and previous snapshot, including unpublished entries, and both WebP variants of every image they reference. Only remove verified unreferenced objects after review. Reopen previews afterward.

### Diagnosing a failed publish

Refresh the owner preview and check **View live** before repeating a publish. In Vercel, open the project's **Logs**, select the environment and time of the request, and filter by `/api/cms/publish`. Search for the reference shown in parentheses in the preview. The same `ref` groups the server events for one click. Each event records the stage, error code and attempt number. The diagnostic logger omits credentials, content, URLs and upstream error messages.

- `catalog.read` or `catalog.activate` with `CATALOG_CONFLICT` means the catalog version could not be confirmed. The server compares the uncached download tag to Blob metadata and uses the exact metadata tag for the conditional write. A conflict permits one fresh attempt with all draft, generation and lock checks repeated. If the conflict persists, refresh and verify the current state. Never override the write condition.
- `BLOB_ACCESS` calls for checking the private store connection and write permissions for the affected Vercel environment. For `BLOB_RATE_LIMIT`, check usage and retry later.
- `notion.sync` with `NOTION_SYNC` means the previous catalog was restored. Look for the matching `cms.publish.sync` event and its Notion error code, then check page access and properties. A failure at `catalog.restore` requires checking the live site and Notion before taking further action.
- A `cms.publish.recovered` event means the server verified its own activation after a failed response. A `cms.publish.unlock` warning can follow a successful publish. Check the live entry and allow the lock to expire before another change.

### Portable export

From Web with Node 24 and dependencies installed, run `npm run export:cms -- /absolute/new/directory` in a shell with the private store ID and valid Vercel OIDC credentials or an existing Blob read-write token. The directory must be new and outside Web. The default is the ignored repository-level cms-export directory. The command verifies hashes and saves active CMS entries in published.json with HTML, dates, categories, slugs, captions and relative paths to full-size WebP files in media/. Keep this separate from source control. Original uploads remain in Notion. This export excludes drafts, rollback history and legacy files.

### Legacy migration

The initial transition keeps all 11 local essays, their translations, and 21 curated photos in place. Gallery also includes local article covers, inline images and extra photos from the article list. A gallery.json entry with enabled set to false keeps a local image out of Gallery. Git retains the original Markdown, JSON, assets, dates, metadata, captions, source links and routes. CMS posts appear alongside them. Existing article IDs are reserved. No bulk import, publication or deletion is performed.

For a future opt-in migration, first inventory each article ID, language, date and asset hash and each gallery source and caption. Map each to one Notion page ID in a private checklist. Import copies as drafts only after approval. Compare previews against the existing desktop and phone pages, including translated URLs, wide photos and source links. Keep entries with unsupported metadata in Git. Before activating a migrated entry, implement a reviewed one-to-one mapping that replaces exactly its legacy item while live and preserves the original slug. Do not work around the reservation with a second slug. Keep the originals and verify rollback and redirects before considering retirement.
