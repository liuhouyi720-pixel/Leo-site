# Leo's Site

Houyi (Leo) Liu's personal website brings together business analytics and AI projects, work experience, photography, and essays published under **Perspectives**.

The site uses the Next.js 16 App Router, React 19, and TypeScript. It reads JSON and Markdown directly from the repository, so you can run it locally without a database, CMS, or API keys.

## Run locally

Install Node.js 20.9 or later and npm. From the repository root, run

```sh
cd Web
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run all npm commands from [Web/](Web/), where the app and lockfile live.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build locally after building. |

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

### Add a Perspectives article

1. Write the article in `Web/src/content/perspectives/my-essay.md` and place its cover image in `Web/public/perspectives/images/`.
2. Add an entry to [articles.json](Web/src/content/perspectives/articles.json) with a unique `id`, title, date (`YYYY-MM-DD`), summary, `imageUrl`, and `imageAlt`. Set `markdownFile` to `perspectives/my-essay.md`, relative to `Web/src/content/`.
3. Preview `/article/<id>` and check the listing at `/perspectives`. The home page automatically shows the newest articles by date.

For a multilingual example, see the `follow-my-heart` entry and its [English](Web/src/content/perspectives/follow-my-heart.md) and [Chinese](Web/src/content/perspectives/follow-my-heart-zh.md) files. The Chinese version is available at `/article/follow-my-heart?lang=zh`.

## Deploy on Vercel

Set the project's **Root Directory** to `Web` and use the **Next.js** framework preset. [next.config.mjs](Web/next.config.mjs) and [vercel.json](Web/vercel.json) preserve older links, including URLs with the `/Web/` prefix.
