# Leo's Site

Houyi (Leo) Liu's personal website brings together business analytics and AI projects, work experience, photography, and essays published under **Perspectives**.

The site uses the Next.js 16 App Router, React 19, and TypeScript. It reads JSON and Markdown directly from the repository, so you can run it locally without a database, CMS, or API keys.

For daily publishing, use **Website Studio** in Notion. The [mobile publishing guide](docs/notion-cms.md) covers connection settings, templates, previews, rollback, migration and export.

## Run locally

Install Node.js 24 and npm. From the repository root, run

```sh
cd Web
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run all npm commands from [Web/](Web/), where the app and lockfile live.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm test` | Run the CMS unit tests. |
| `npm run assess:cms-images` | [Estimate storage savings](docs/notion-cms.md#read-only-assessment-of-existing-images) for oversized private CMS images. Requires Blob read access. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build locally after building. |

The optional browser suite runs against a separate production process with synthetic data and mocked external services. After building, run `python3 tests/browser.py` from Web on a machine with Python Playwright and Chromium installed. It binds loopback port 3271. Do not preload the fixture on a deployed server.

## Site map

- The home page and `/perspectives` use the sorted article list. Both `/article/[id]` and the older query route share ArticleView, translations, article photos and lightbox.
- `/gallery` uses GalleryViewer and Showcase. The old HTML redirects and JSON rewrite remain in the Next and Vercel configs.
- Projects, experience, About, notes, and custom project pages remain in Git. No other CMS databases are required.
- The owner preview lives at `/preview/[Notion page ID]`. Server-only CMS code lives in `Web/src/lib/cms`. The site uses Node functions for previews, publication, private media and dynamic content. Keep the existing Next.js deployment and root directory. Static HTML export cannot run these routes.

## Update the site

| What to change | Where to edit |
| --- | --- |
| Navigation, contact links, and résumé path | [site.json](Web/src/content/site.json) |
| Home, About, and Experience pages | [home.json](Web/src/content/home.json), [about.json](Web/src/content/about.json), [experience.json](Web/src/content/experience.json) |
| Project listings, figures, and downloads | [projects.json](Web/src/content/projects.json) |
| Perspectives articles and translations | [articles.json](Web/src/content/perspectives/articles.json) and [Markdown files](Web/src/content/perspectives/) |
| Gallery photos and captions | [src/content/gallery.json](Web/src/content/gallery.json) |
| Page layouts, shared components, and styles | [app/](Web/src/app/), [components/](Web/src/components/), [styles/](Web/src/styles/) |

Store images, videos, and downloadable files in [Web/public/](Web/public/). Use paths relative to the site root in content files. For example, `Web/public/image/IMG_2191.jpg` is available at `/image/IMG_2191.jpg`.

### Add a Perspectives article in Git

1. Write the article in `Web/src/content/perspectives/my-essay.md` and place its cover image in `Web/public/perspectives/images/`.
2. Add an entry to [articles.json](Web/src/content/perspectives/articles.json) with a unique `id`, title, date (`YYYY-MM-DD`), summary, `imageUrl`, and `imageAlt`. Set `markdownFile` to `perspectives/my-essay.md`, relative to `Web/src/content/`.
3. Preview `/article/<id>` and check the listing at `/perspectives`. The home page automatically shows the newest articles by date.

For a multilingual example, see the `follow-my-heart` entry and its [English](Web/src/content/perspectives/follow-my-heart.md) and [Chinese](Web/src/content/perspectives/follow-my-heart-zh.md) files. The Chinese version is available at `/article/follow-my-heart?lang=zh`.

## Deploy on Vercel

Set the project's **Root Directory** to `Web` and use the **Next.js** framework preset. [next.config.mjs](Web/next.config.mjs) and [vercel.json](Web/vercel.json) preserve older links, including URLs with the `/Web/` prefix.
