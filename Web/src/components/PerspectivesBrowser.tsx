'use client';

import { responsive } from '@/lib/media';
import Link from 'next/link';
import { useState } from 'react';
import type { ArticleItem } from '@/lib/types';

const fallbackImage = '/perspectives/images/silicon-valley-fire-1.jpg';
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function PerspectivesBrowser({ articles }: { articles: ArticleItem[] }) {
  const [count, setCount] = useState(4);
  return (
    <>
      <section className="perspectives-grid" aria-live="polite">
        {articles.length === 0 && <p className="perspectives-empty">No articles available.</p>}
        {articles.slice(0, count).map((article) => (
          <article key={article.id} className="perspective-card">
            <Link
              className="perspective-link"
              href={'/article/' + encodeURIComponent(article.id)}
              aria-label={article.title}
            >
              <img
                {...responsive(article.imageUrl)} src={article.imageUrl || fallbackImage}
                alt=""
                onError={({ currentTarget }) => {
                  if (currentTarget.getAttribute('src') !== fallbackImage)
                    currentTarget.src = fallbackImage;
                }}
              />
              <span className="perspective-tag">{article.category || 'Article'}</span>
              <div className="perspective-panel">
                <p className="perspective-meta">
                  <span>{article.category || 'Article'}</span>
                  <time dateTime={article.date}>{dateFormat.format(new Date(article.date))}</time>
                </p>
                <h2>{article.title}</h2>
                <p className="perspective-summary">{article.summary}</p>
                <span className="perspective-cta" aria-hidden="true">
                  LEARN MORE →
                </span>
              </div>
            </Link>
          </article>
        ))}
      </section>
      {articles.length > count && (
        <div className="perspectives-actions">
          <button
            type="button"
            className="perspectives-view-more"
            onClick={() => setCount(count + 8)}
          >
            VIEW MORE ↓
          </button>
        </div>
      )}
    </>
  );
}
