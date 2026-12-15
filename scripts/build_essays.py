"""Build the static reading pages from Web/perspectives. Run with mistune 3.x."""
import json
import re
from datetime import date
from html import escape
from pathlib import Path

import mistune

WEB = Path(__file__).resolve().parents[1] / "Web"
ORIGIN = "https://leo-site-web.vercel.app"
catalog = json.loads((WEB / "perspectives/articles.json").read_text(encoding="utf8"))
listing = (WEB / "perspectives.html").read_text(encoding="utf8")
header = listing[listing.index("  <header"):listing.index("</header>") + 9]
footer = listing[listing.index("  <footer"):listing.index("</footer>") + 9]
markdown = mistune.create_markdown(escape=False, plugins=["table", "strikethrough"])
esc = escape

for article in catalog:
    translations = article.get("translations", {"en": article})
    for lang, edition in translations.items():
        title = esc(edition["title"])
        summary = esc(edition["summary"])
        text = (WEB / edition["markdownFile"]).read_text(encoding="utf8").strip()
        text = re.sub(r"\A---\n.*?\n---\n", "", text, count=1, flags=re.S).lstrip()
        lines = text.splitlines()
        if lines and lines[0].removeprefix("# ").strip() == edition["title"]:
            text = "\n".join(lines[1:]).lstrip()
        # Keep the header's lead photo once; remove only the identical opening image.
        text = re.sub(r"\A(\s*(?:\*Houyi Liu\*\s*)?)!\[[^\]]*\]\(" +
                      re.escape(article["imageUrl"]) + r"\)\s*", r"\1", text, count=1)
        if article["id"] == "fire-from-silicon-valley":
            text = text.removesuffix("March 4, 2026, New York").rstrip().removesuffix("---").rstrip()
        if article["id"] == "msba-notes":
            text = text.removesuffix("## Introduction").rstrip()
        body = markdown(text)
        stamp = date.fromisoformat(article["date"])
        months = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
        when = f"{stamp.day} {months[stamp.month-1]} {stamp.year}" if lang == "fr" else f"{stamp:%B} {stamp.day}, {stamp.year}"
        path = f'essays/{article["id"]}/' + ("" if lang == "en" else f"{lang}.html")
        switch = ""
        if len(translations) > 1:
            links = []
            for key, other in translations.items():
                href = f'essays/{article["id"]}/' + ("" if key == "en" else f"{key}.html")
                active = ' aria-current="page" class="article-language-link is-active"' if key == lang else ' class="article-language-link"'
                links.append(f'<a{active} lang="{key}" href="{href}">{esc(other["label"])}</a>')
            switch = '<nav class="article-language-switcher" aria-label="Article language"><div class="article-language-options">' + "".join(links) + "</div></nav>"
        img = esc(article["imageUrl"])
        cap = esc(article.get("imageCaption", ""))
        lead = "article-lead-image" + (" article-lead-image--portrait" if article.get("imageOrientation") == "portrait" else "")
        gallery = "".join(f'<img loading="lazy" src="{esc(p["src"])}" alt="{esc(p["alt"])}">' for p in article.get("galleryImages", []) if p["src"] not in text)
        related = sorted((a for a in catalog if a != article), key=lambda a: (a["category"] == article["category"], a["date"]), reverse=True)[:3]
        cards = "".join(f'<article class="related-card"><a href="essays/{esc(a["id"])}/"><img loading="lazy" src="{esc(a["thumbnail"])}" alt="{esc(a["imageAlt"])}"><h3>{esc(a["title"])}</h3></a></article>' for a in related)
        page = f'''<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<base href="../../"><title>{title} | Houyi (Leo) Liu</title><meta name="description" content="{summary}">
<link rel="canonical" href="{ORIGIN}/{path}"><meta property="og:url" content="{ORIGIN}/{path}"><meta property="og:type" content="article">
<meta property="og:title" content="{title} | Houyi Liu"><meta property="og:description" content="{summary}">
<meta property="og:image" content="{ORIGIN}/{img}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="portfolio.css">
<script defer src="site-footer.js"></script></head><body>
{header}
<main class="container page-main article-layout"><article>
<header class="article-head"><p class="kicker">{esc(article["category"])} / <time datetime="{stamp}">{when}</time></p><h1>{title}</h1><p>{summary}</p></header>
{switch}
<figure class="{lead}"><img src="{img}" alt="{esc(article["imageAlt"])}">{("<figcaption>" + cap + "</figcaption>") if cap else ""}</figure>
<div class="article-content">{body}</div>
{('<div class="duo section article-gallery">' + gallery + '</div>') if gallery else ''}
</article><section class="section"><h2>{"À lire aussi" if lang == "fr" else "More perspectives"}</h2><div class="related-grid">{cards}</div></section></main>
{footer}
</body></html>
'''
        target = WEB / path
        if path.endswith("/"):
            target /= "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(page, encoding="utf8", newline="\n")
