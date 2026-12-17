# Personal Website Frontend Redesign Specification (Fiber-Inspired)

- **Branch:** `redesign/fiber-frontend` (branched from `main`)
- **Design Reference:** `https://fiber.framer.ai/` (`https://www.framer.com/marketplace/templates/fiber/`)
- **Target Scope:** `Web/` frontend UI, layout, typography, navigation, and interactions
- **Deployment Target:** Existing GitHub → Vercel static deployment (`Web/` root, Vercel project `leo-site-web` in `Web/.vercel/project.json`, routing in `Web/vercel.json`)
- **Technical Constraint:** Zero-build static HTML5, CSS3, and vanilla ES6+ JavaScript (no Framer dependency, no bundler or Node build step required). All existing JSON/Markdown content files, deep-link URLs, and functionality must be preserved.

---

## 1. Visual Design System & Tokens

Create `Web/styles/tokens.css` and `Web/styles/fiber.css` to replace the current mixed palettes (`#ebebeb` in `Web/style.css`, `#254da5` in `Web/experience.css`, `#163e36` in `Web/projects.css`, and `#69ea58` neon green in `perspectives.html`) with Fiber's cohesive monochromatic editorial system.

### 1.1 Color Palette

| Token | Value | Usage |
| --- | --- | --- |
| `--color-bg` | `#fafafa` | Global page background, preloader surface, active bottom nav pill |
| `--color-ink` | `#121212` | Primary headings, body emphasis, primary button fill, active pill text |
| `--color-ink-70` | `rgba(18, 18, 18, 0.7)` | Secondary copy, metadata labels, resting navigation/footer links |
| `--color-ink-50` | `rgba(18, 18, 18, 0.5)` | Floating bottom pill nav backdrop (paired with `blur(10px)`) |
| `--color-ink-30` | `rgba(18, 18, 18, 0.3)` | Underline-only form inputs, secondary borders |
| `--color-ink-10` | `rgba(18, 18, 18, 0.1)` | Hairline section dividers, table rules, subtle card outlines |
| `--color-ink-5` | `rgba(18, 18, 18, 0.05)` | Subtle hover fills and placeholder surfaces |
| `--color-white-100` | `#fafafa` | Text/icons overlaid on dark media scrims |
| `--color-white-60` | `rgba(250, 250, 250, 0.6)` | Muted metadata overlaid on dark media scrims |
| `--scrim-bottom` | `linear-gradient(180deg, rgba(18, 18, 18, 0) 0%, rgba(18, 18, 18, 0.7) 100%)` | Bottom gradient overlay on project/essay/gallery imagery |

**Rule:** No chromatic brand accent color is used in the UI chrome. Photography, data figures, and linked live demos carry all color.

### 1.2 Typography

* **Font Stack:** `'Inter Display', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
  * Load `Inter` (weights `400`, `500`, `600`) via Google Fonts or local `@font-face` (`Inter Display` optional/fallback to `Inter` with `-webkit-font-smoothing: antialiased` and `text-rendering: optimizeLegibility`).
  * For Chinese (`:lang(zh)`) essays in `article.html`, preserve `line-height: 1.85; line-break: strict;`.

| Role | Desktop (`>=1200px`) | Tablet (`810–1199px`) | Mobile (`<=809px`) | Weight | Line Height | Tracking |
| --- | --- | --- | --- | --- | --- | --- |
| `H1` (Display / Page Title) | `28px` | `24px` | `22px` | `500` | `1.2` | `-0.01em` |
| `H2` (Section Heading) | `20px` | `20px` | `18px` | `500` | `1.3` | `-0.005em` |
| `H3` (Card / Subheading) | `18px` | `18px` | `16px` | `500` | `1.3` | `0` |
| `H4` | `16px` | `16px` | `16px` | `500` | `1.3` | `0` |
| `H5` | `14px` | `14px` | `14px` | `500` | `1.3` | `0` |
| `H6` | `12px` | `12px` | `12px` | `500` | `1.3` | `0` |
| `Body L` (Lead / Intro Copy) | `18px` | `18px` | `16px` | `500` | `1.35` | `0` |
| `Body M` (Standard UI Body) | `14px` | `14px` | `14px` | `400` | `1.45` | `0` |
| `Prose` (Long-form Articles) | `16px` | `16px` | `16px` | `400` | `1.7` | `0` |
| `Body S` (Captions / Meta) | `12px` | `12px` | `12px` | `400` | `1.3` | `0` |
| `Label` (Nav / Controls) | `14px` | `14px` | `14px` | `500` | `1.25` | `0` |

### 1.3 Layout Grid, Spacing & Radii

* **Full-Bleed Fluid Width:** Remove the centered `1280px` `.container` cap on showcase grids so content spans the full viewport width minus symmetric outer margins.
* **Outer Horizontal Margins (`--page-pad`):**
  * Desktop (`>=1200px`): `32px`
  * Tablet (`810–1199px`): `32px`
  * Mobile (`<=809px`): `16px`
* **Grid Gutters:**
  * Media grids (`Projects`, `Gallery`, `Perspectives`): `4px` column and row gaps (ultra-tight hairline separation).
  * 2-column sticky editorial splits (`Case Study`, `Article Reader`, `Experience`): `48px` column gap on Desktop, `32px` on Tablet, `24px` stacked gap on Mobile.
  * Vertical media plate stack gap: `16px`.
* **Border Radius:**
  * **All cards, images, figures, buttons, and form inputs:** `0px` (sharp rectangular geometry).
  * **Bottom Floating Navigation Pill:** `99px` (full capsule) exclusively.

---

## 2. Shared Navigation Shell & Global Behaviors

Centralize the currently duplicated `<header>` and `<footer>` markup into a lightweight ES module (`Web/scripts/shell.js`) loaded on all pages (removing reliance on the unused `Web/nav.html` fragment).

### 2.1 Top Fixed Header (`56px` height)

* **Positioning & Surface:** `position: fixed; top: 0; left: 0; right: 0; height: 56px; z-index: 40;` with `background: rgba(250, 250, 250, 0.8); backdrop-filter: blur(10px);` and horizontal padding `--page-pad`.
* **Three-Zone Flex/Grid Layout (Desktop `>=810px`):**
  1. **Left:** Live local clock + city (`HH:MM Urbana` or configurable `America/Chicago` / `America/New_York` via `Intl.DateTimeFormat`, updated every 30s) followed by `Houyi (Leo) Liu` (linking to `index.html`).
  2. **Center:** Minimalist `24×24px` geometric monogram SVG linking to `index.html`.
  3. **Right:** Inline external/quick links (`LinkedIn`, `Resume`, `Email`) styled in `Label` (`14px`, weight `500`), shifting from `--color-ink-70` to `--color-ink` over `0.15s`.
* **Mobile Adaptation (`<=809px`):**
  * Hide the live clock and text name on the left; shift the `24×24px` monogram SVG to the left edge (`16px` margin), and keep `LinkedIn`, `Resume`, `Email` inline on the right. No hamburger menu.

### 2.2 Bottom Floating Pill Navigation

* **Positioning:** `position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 50;` (`bottom: max(16px, env(safe-area-inset-bottom))` on mobile).
* **Container Style:** `border-radius: 99px; background: var(--color-ink-50); backdrop-filter: blur(10px); padding: 4px; display: inline-flex; gap: 2px;`.
* **Primary 5 Destinations:**
  1. `Index` → `index.html`
  2. `Projects` → `projects.html`
  3. `Perspectives` → `perspectives.html`
  4. `Gallery` → `gallery.html`
  5. `About` → `who-am-i.html`
* **Active & Hover States:**
  * Active route receives `background: var(--color-bg); color: var(--color-ink); border-radius: 99px; padding: 8px 14px;` (also highlight `Perspectives` when viewing `article.html`, and `About` when viewing `my-experience.html`).
  * Inactive routes use `color: var(--color-white-100); padding: 8px 14px; border-radius: 99px;` with subtle hover opacity transition (`0.15s`).
  * *Mobile Width Note:* At `390px` viewport width, keep labels concise (`Index`, `Projects`, `Essays` or `Perspectives`, `Gallery`, `About`) with `padding: 7px 10px; font-size: 13px;` on `<=420px` so the capsule stays centered within `343px` without wrapping.

### 2.3 Static Footer

* Rendered on all scrollable pages (omitted on desktop viewport-locked `index.html`, included on mobile `index.html` and all subpages).
* **Layout:** `padding: 64px var(--page-pad) 104px;` (bottom clearance accounts for the floating pill nav), `border-top: 1px solid var(--color-ink-10);`.
* **Content (fixing current email inconsistencies):**
  * Left: `© 2026 Houyi (Leo) Liu` + `liuhy0720@outlook.com` (`mailto:liuhy0720@outlook.com`).
  * Right: Horizontal link row (`Experience` → `my-experience.html`, `Projects` → `projects.html`, `Perspectives` → `perspectives.html`, `Gallery` → `gallery.html`, `Notes` → `notes/index.html`, `Resume` → `Resume Houyi LIU.pdf`, `Contact` → `who-am-i.html#contact-me`). Wraps cleanly into 2 lines on mobile.

### 2.4 Preloader, Motion & Reduced-Motion Rules

* **Session-Once Preloader:** Full-screen `#fafafa` overlay (`z-index: 100`) shown once per browser session (`sessionStorage.getItem('fiber-loaded')`): top-left `Leo Liu`, horizontal `1px` `#121212` progress bar animating `0% → 100%`, bottom-right large tabular percentage counter, fading out smoothly (`0.3s`).
* **Hover & Route Transitions:** Standard `0.15s ease` on text links (`--color-ink-70` → `--color-ink` + subtle underline), `0.25s ease` opacity entrance on page content.
* **Accessibility:** `@media (prefers-reduced-motion: reduce)` skips the preloader, disables 3D stack animation, and sets transition durations to `0ms`. All interactive elements use `:focus-visible { outline: 2px solid var(--color-ink); outline-offset: 3px; }`.

---

## 3. Page-by-Page Redesign Specification

### 3.1 Homepage (`Web/index.html`)

* **Content Source:** Featured items from `Web/projects.json` + latest essays from `Web/perspectives/articles.json`.
* **Desktop (`>=1200px`) — Viewport-Locked Editorial Showcase (`height: 100dvh; overflow: hidden;`):**
  * **Hero Copy (Top-Left, `position: relative; z-index: 10; max-width: 460px; padding: 120px 0 0 var(--page-pad);`):**
    * `H1`: *"Houyi (Leo) Liu builds analytics, financial models, and applied AI tools translated into clear decisions."*
    * Secondary subtle links below (`Body M`, `--color-ink-70`): `View all projects →` (`projects.html`), `Read perspectives →` (`perspectives.html`).
  * **Diagonal 3D Perspective Card Stack:**
    * Full-bleed stage (`position: absolute; inset: 0; perspective: 1400px;`) displaying 6–8 curated cards (top projects like *F1 Pitwall Voice Agent*, *Beyond the Financial Model*, *The Shape of Threat*, *When Green Acquisitions Deliver* + recent perspectives like *Follow My Heart, Wherever It Leads*, *Rethinking American Healthcare*).
    * Cards are `0px`-radius frames with `object-fit: cover` imagery, bottom `--scrim-bottom`, and white bottom-left title + category label (`Project` / `Essay`).
    * Cards drift gently along a bottom-left → top-right diagonal plane in 3D space (with subtle wheel/drag scrub support and hover pause); clicking any card navigates directly to its project or article URL.
* **Tablet & Mobile (`<=1199px` / `<=809px`):**
  * Unlocks normal document scroll (`height: auto; overflow: visible;`).
  * Top hero `H1` + links sit at `padding: 96px var(--page-pad) 32px;`.
  * The 3D diagonal stack converts into a **single-column vertical card stack** (`padding: 0 var(--page-pad); display: grid; gap: 4px;`) of full-width `0px`-radius cards (`aspect-ratio: 4 / 3`, bottom scrim + white title), followed by the static footer.
* *(Optional Hybrid Alternative if desired during implementation: add a scrollable "Selected Writing & Focus" hairline index below the fold on desktop instead of locking `100dvh`.)*

### 3.2 Projects Hub & Case Study View (`Web/projects.html`, `Web/projects-hub.js`, `Web/projects.css`)

* **Content Source:** `Web/projects.json` (preserving all 7 entries and every field: `id`, `title`, `subtitle`, `date`, `dateLabel`, `tags`, `status`, `featured`, `featuredCluster`, `demoUrl`, `detailUrl`, `detailLabel`, `cover`, `oneLiner`, `problem`, `approach`, `results`, `meaning`, `metrics`, `methods`, `glossary`, `figures`, `downloads`).
* **Top Header Block (`padding: 96px var(--page-pad) 24px;`):**
  * `H1`: `Projects`
  * Subtitle (`Body L`, `--color-ink-70`): *"Turning data into a clearer view of the game, the economy, and everyday decisions."*
  * **Minimal Hairline Topic Filter Bar:** Horizontal flex row (`overflow-x: auto` on mobile) of text-only filter buttons (`All`, `Machine Learning`, `Sports Analytics`, `Healthcare`, etc.) with superscript/muted counts (`7`, `3`, etc.). Active state uses `color: var(--color-ink); border-bottom: 1.5px solid var(--color-ink);` instead of pill borders.
* **Projects Grid (`/works` pattern):**
  * Desktop/Tablet (`>=810px`): **2-column grid** (`grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 0 var(--page-pad);`).
  * Mobile (`<=809px`): **1-column grid** (`grid-template-columns: 1fr; gap: 4px;`).
  * **Card Design (`0px` radius):**
    * Height `440px` on desktop (`260px` on mobile), full-bleed `cover.src` (or fallback thumbnail for text-only ML projects, paired with clean `--color-ink-5` architectural placeholder if no cover exists).
    * Bottom `--scrim-bottom` overlay displaying `title` (`H3`, `#fafafa`), `dateLabel` / `status` (`Body S`, `rgba(250,250,250,0.6)`), and subtle `↗` / `→` indicator.
* **Case Study Detail View (Fiber `/works/<slug>` pattern):**
  * Supports deep links (`projects.html?id=<id>` and legacy `projects.html#<id>`). When a project card is clicked (or visited via `?id=`), render Fiber's **2-column sticky editorial layout** (replacing the cramped `<details>` accordion inside cards), while keeping external `demoUrl` (*F1 Pitwall*, *The Shape of Threat*) and custom `detailUrl` (*Beyond the Financial Model*, *When Green Acquisitions Deliver*) buttons prominent:
    * **Left Sticky Column (`position: sticky; top: 88px;` on Desktop):**
      * Back link (`← All projects`)
      * `H1` project title + `subtitle` (`Body L`, `--color-ink-70`)
      * `oneLiner` + structured narrative blocks (`Problem`, `Approach`, `Results`, `Why this matters`)
      * 2-column hairline metadata grid (`Status` | `Date`, `Topics` | `Cluster`)
      * Hairline lists for `Key Metrics`, `Methods`, `Glossary`, and `Source Material / Downloads`
      * Primary action links (`Read case study →` / `View live demo ↗`) + `Next project →` link at bottom
    * **Right Scrolling Media Column:**
      * Cover figure + all `figures[]` stacked vertically (`gap: 16px`, `0px` radius, `12px` `--color-ink-70` captions beneath each image).
    * **Mobile (`<=809px`):** Stacks to 1 column (left metadata/narrative first, right figures below).
* **Custom Sub-sites Preserved:** Keep `Web/projects/healthcare-case-competition/index.html` and `Web/projects/green-ma-thesis/index.html` intact with their dedicated interactive layouts; optionally align their top header/footer links with `shell.js`.

### 3.3 Perspectives & Article Reader (`Web/perspectives.html`, `Web/article.html`)

* **Content Source:** `Web/perspectives/articles.json` + 13 `.md` files in `Web/perspectives/`.
* **Perspectives Listing (`Web/perspectives.html`):**
  * Header block (`H1: Perspectives` + *"Reflections, essays, and field notes."*).
  * **Grid:** 2-column (or 3-column at `>=1400px`) edge-to-edge `4px`-gutter grid (`1` column on mobile `<=809px`).
  * **Editorial Card (`0px` radius):** Full-bleed `imageUrl` (`aspect-ratio: 4 / 3`, respecting `object-position` rules for portraits/subjects), bottom `--scrim-bottom` overlay with `title`, `date`, and available language indicator (`EN / ZH` or `EN / FR`) + subtle `summary` reveal on desktop hover (or clean 1-line summary below image).
  * **Pagination:** Replace the neon-green `#64ea4f` button with a minimalist hairline button (`border: 1px solid var(--color-ink-30); border-radius: 0; padding: 12px 24px; background: transparent;`) showing `"Load more (N remaining)"`.
* **Article Reader (`Web/article.html`):**
  * Preserves `?id=`, `?lang=`, `/article/:id` Vercel rewrite, `showdown@2.1.0` Markdown conversion, YAML frontmatter stripping, `en`/`zh`/`fr` translation switching, portrait/rotated figure handling (`article-lead-image--portrait`, `article-figure--clockwise`), `galleryImages`, and 3-item `related` strip.
  * **Desktop Layout (`>=1100px`) — 2-Column Sticky Editorial Split:**
    * **Left Sticky Rail (`340px` width, `position: sticky; top: 88px;`):** `← Perspectives`, `H1` article title, formatted date, `summary`, and hairline `Language` switcher (`English` / `中文` / `Français` — `#121212` active fill, `0px` radius).
    * **Right Reading Column (`max-width: 720px`):** Lead image (`0px` radius) + caption → rendered Markdown prose (`16px` / `1.7`, `:lang(zh)` `1.85`, `2px solid #121212` left-border blockquotes, `0px` radius figures) → 2-column `4px`-gutter `galleryImages` (if present).
  * **Bottom Related Strip:** 3-column `4px`-gutter grid (`1` column on mobile) of related articles.
  * **Mobile (`<1100px`):** Stacks cleanly into 1 column (header/meta/language switcher above lead image and prose).

### 3.4 Photography Gallery (`Web/gallery.html`)

* **Content Source:** `Web/gallery.json` (preserving all 21 items, `src`, `title`, `caption`, `alt`, `wide`, `source`, `enabled`, and `humanizeFileName` fallback).
* **Grid (`/shots` pattern):**
  * Header block: `H1: Gallery` + subtitle (*"Frames from campuses, cities, and the road."*).
  * **Columns & Gutters:**
    * Desktop (`>=1200px`): **4 columns** (`grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; padding: 0 var(--page-pad);`). Items with `"wide": true` span 2 columns (`grid-column: span 2`).
    * Tablet (`810–1199px`) & Mobile (`<=809px`): **2 columns** (`gap: 4px`, `wide` items span 2 columns).
  * **Card Behavior (`0px` radius):**
    * Replace the 1-second-delay 3D flip (`rotateY(180deg)`) with crisp `object-fit: cover` frames (`aspect-ratio: 4 / 5`, `16 / 10` for `wide`), `0px` radius, and an instant (`0.15s`) bottom `--scrim-bottom` title overlay on desktop hover (plus subtle bottom-left title visible at rest or on touch devices).
* **Lightbox (`<dialog id="photo-viewer">` — Fiber `Shot viewer` pattern):**
  * Full-viewport `#fafafa` modal (`background: var(--color-bg); color: var(--color-ink);`).
  * **Top Bar (`56px`, hairline bottom border):** Left shows `"N / 21"` (tabular numerals) + photo `title`; right holds hairline `Previous`, `Next`, and `Close` buttons.
  * **Stage & Details:** Centered high-resolution image (`max-height: calc(100dvh - 180px); object-fit: contain;`) above a clean footer bar displaying `caption` and the preserved `source` deep-link (`"Read: <source.label> →"`).
  * **Interactions Preserved:** `ArrowLeft` / `ArrowRight` / `Escape` keyboard shortcuts, touch horizontal swipe gestures, and focus restoration.

### 3.5 About, Experience & Contact (`Web/who-am-i.html`, `Web/my-experience.html`, `Web/experience.css`)

* **About & Contact (`Web/who-am-i.html`):**
  * **Content Source:** `Web/who-am-i.json` + portrait `Web/image/IMG_2191.jpg`.
  * **Top Split:** Left column renders `who-am-i.json` `title`, `introduction`, and `sections` in clean monochrome typography with `1px` hairline separators; right column displays `image/IMG_2191.jpg` (`0px` radius, `aspect-ratio: 4 / 5`, `object-fit: cover`).
  * **Directory Grid (Fiber `/about` pattern):** 2-column hairline directory linking key areas (`Education`, `Core Skills`, `Experience Timeline →`, `Selected Projects →`, `Writing →`, `Resume PDF ↗`).
  * **Contact Block (`#contact-me`, Fiber `/contact` pattern):**
    * 2-column info grid (`Email: liuhy0720@outlook.com`, `LinkedIn`, `Handshake`, `Resume PDF`).
    * Minimal **underline-only form** (`border: 0; border-bottom: 1px solid var(--color-ink-30); border-radius: 0; background: transparent; padding: 12px 0;`) for `First name`, `Last name`, `Email`, `Message` + sharp `#121212` `Send message` button (`mailto:liuhy0720@outlook.com`).
* **Experience (`Web/my-experience.html` & `Web/experience.css`):**
  * Preserves all 4 work experiences (*J.P. Morgan Securities (China)*, *Huaxi Securities*, *Vanho Securities*, *China Household Finance Survey*) and 2 education entries (*UIUC Gies MSBA*, *Baruch College Zicklin / SWUFE*).
  * Replaces `#254da5` timeline dots and blue borders with Fiber's **2-column sticky-heading directory**: left sticky label (`Work experience`, `Education`) paired with right hairline-separated (`1px solid var(--color-ink-10)`) entries displaying date/location metadata (`Body S`, `--color-ink-70`), organization (`H2`), role (`Body M`, weight `500`), and concise descriptions.

---

## 4. Compatibility, URL Preservation & Verification Plan

### 4.1 Preserved URLs & Vercel Config

* Keep `Web/vercel.json` untouched so existing redirects (`/Web/:path*`) and rewrites (`/article/:id`, `/my-experience.json`) continue working identically.
* Keep all existing `.html` filenames (`index.html`, `who-am-i.html`, `my-experience.html`, `projects.html`, `perspectives.html`, `article.html`, `gallery.html`) and project sub-routes (`projects/healthcare-case-competition/`, `projects/green-ma-thesis/`) intact so no external links or bookmarks break.

### 4.2 Local Preview & Acceptance Checklist

Serve `Web/` locally during implementation:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory Web
```

Verify every page across **Desktop (`1440×900`)**, **Tablet (`862×900`)**, and **Mobile (`390×844`)**:
1. Top `56px` header hides clock/name on mobile and aligns monogram left; bottom floating pill stays centered without wrapping or clipping.
2. Home `/` diagonal card showcase is interactive on desktop and collapses cleanly to a scrollable 1-col stack on mobile.
3. Projects `/projects.html` topic filters, 2-col `4px` grid, sticky 2-col case-study view (`?id=`), `projects/healthcare-case-competition/`, `projects/green-ma-thesis/`, and external demo links all function.
4. Perspectives `/perspectives.html` pagination and `/article.html?id=...&lang=...` bilingual/trilingual switching (`en`/`zh`/`fr`), portrait figures, and CJK line-breaking work cleanly.
5. Gallery `/gallery.html` renders 4-col (desktop) / 2-col (mobile) `4px` grid and opens the `Shot viewer` `<dialog>` with keyboard, swipe, and `source` links intact.
6. `prefers-reduced-motion: reduce` disables preloader and motion effects.
