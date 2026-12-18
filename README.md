# Leo-site

The Next.js App Router application lives in `Web/`. Use Node 24 and run the following from that directory.

```sh
npm ci
npm run dev
```

The existing Markdown, photos and JSON work without account credentials. See [Publish from Notion](docs/notion-cms.md) for one-time setup, templates, migration, limits and export.

## Checks

Run `npm run lint`, `npm test` and `npm run build`. Use `npm start` for the production server. The optional browser suite runs against a separate production process with synthetic data and mocked external services. After building, run `python3 tests/browser.py` from Web on a machine with Python Playwright and Chromium installed. It binds loopback port 3271. Do not preload the fixture on a deployed server.

## Site map

- The home page and `/perspectives` use the sorted article list. Both `/article/[id]` and the older query route share ArticleView, translations, article photos and lightbox.
- `/gallery` uses GalleryViewer and Showcase. The old HTML redirects and JSON rewrite remain in the Next and Vercel configs.
- Projects, experience, About, notes, and custom project pages remain in Git. No other CMS databases are required.
- The owner preview lives at `/preview/[Notion page ID]`. Server-only CMS code lives in `Web/src/lib/cms`. The site uses Node functions for previews, publication, private media and dynamic content. Keep the existing Next.js deployment and root directory. Static HTML export cannot run these routes.
