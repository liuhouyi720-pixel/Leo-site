'use client';

import { responsive } from '@/lib/media';
import Link from 'next/link';
import type { ArticleItem } from '@/lib/types';

const fallbackImage = '/perspectives/images/silicon-valley-fire-1.jpg';
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function PerspectivesBrowser({
  articles,
  expanded,
}: {
  articles: ArticleItem[];
  expanded: boolean;
}) {
  const visibleArticles = expanded ? articles : articles.slice(0, 4);
  return (
    <>
      <section className="perspectives-grid" aria-live="polite">
        {articles.length === 0 && <p className="perspectives-empty">No articles available.</p>}
        {visibleArticles.map((article) => (
          <article key={article.id} className="perspective-card">
            <Link
              className="perspective-link"
              href={'/article/' + encodeURIComponent(article.id)}
              aria-label={article.title}
            >
              <img
                {...responsive(article.imageUrl)}
                src={article.imageUrl || fallbackImage}
                alt=""
                onError={({ currentTarget }) => {
                  if (currentTarget.getAttribute('src') !== fallbackImage)
                    currentTarget.src = fallbackImage;
                }}
              />
              <span className="perspective-tag">{article.category || 'Article'}</span>
              <div className="perspective-panel">
                <p className="perspective-meta">
                  <time dateTime={article.date}>{dateFormat.format(new Date(article.date))}</time>
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M4 16 16 4M5 4h11v11"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </p>
                <h2>{article.title}</h2>
                <div className="perspective-reveal">
                  <div>
                    <p className="perspective-summary">{article.summary}</p>
                    <span className="perspective-cta" aria-hidden="true">
                      Read article →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </article>
        ))}
      </section>
      {articles.length > visibleArticles.length && (
        <div className="perspectives-actions">
          <Link
            href="/perspectives?view=all"
            className="perspectives-view-more"
            replace
            scroll={false}
          >
            View more ↓
          </Link>
        </div>
      )}
    </>
  );
}
