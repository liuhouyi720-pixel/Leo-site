# Portfolio maintenance

Serve `Web/` as a static site (for example, `python -m http.server 4173 --bind 127.0.0.1 --directory Web`). No build step or external Markdown service is required to deploy the checked-in pages.

- Edit essay copy in `Web/perspectives/*.md` and metadata in `Web/perspectives/articles.json`. Run `python scripts/build_essays.py` (Mistune 3.x) and commit the generated pages under `Web/essays/`. These pages include static social metadata and preserve the old article links through `article.html`.
- After replacing a gallery, essay, or homepage image, run `python scripts/build_thumbnails.py` (Pillow with WebP support). Originals stay available to the full-screen viewer.
- Project copy and source links live in `Web/projects.json`. The contact footer is shared through `Web/site-footer.js`.
- To check responsive layouts and key interactions, start the preview and run `node scripts/check-portfolio.cjs` with Playwright installed. Set `PREVIEW_URL` or `CHROME_PATH` to override the defaults.
