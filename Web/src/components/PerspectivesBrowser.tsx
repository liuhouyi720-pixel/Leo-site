'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { ArticleItem } from '@/lib/types';

const FALLBACK_IMAGE = '/perspectives/images/silicon-valley-fire-1.jpg';
const INITIAL_VISIBLE = 4;
const LOAD_MORE_STEP = 8;

function formatDateUpper(value: string): string {
  return new Date(`${value}T00:00:00`)
    .toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    .toUpperCase();
}

interface PerspectivesBrowserProps {
  articles: ArticleItem[];
}

export function PerspectivesBrowser({ articles }: PerspectivesBrowserProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  if (articles.length === 0) {
    return (
      <div id="perspectives-grid" className="perspectives-grid" style={{ marginTop: '40px' }}>
        <p className="perspectives-empty">No articles available.</p>
      </div>
    );
  }

  const visibleArticles = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  return (
    <>
      <div id="perspectives-grid" className="perspectives-grid" style={{ marginTop: '40px' }}>
        {visibleArticles.map((article) => (
          <article key={article.id} className="perspective-card">
            <Link
              className="perspective-link"
              href={`/article/${encodeURIComponent(article.id)}`}
              aria-label={article.title}
            >
              <img
                src={article.imageUrl}
                alt={article.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />
              <span className="perspective-tag">ARTICLE</span>
              <div className="perspective-panel">
                <p className="perspective-meta">
                  <span>ARTICLE</span>
                  <span>{formatDateUpper(article.date)}</span>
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
      </div>

      <div className="perspectives-actions">
        <button
          id="view-more-btn"
          className="perspectives-view-more"
          type="button"
          hidden={!hasMore}
          disabled={!hasMore}
          onClick={() => setVisibleCount((count) => count + LOAD_MORE_STEP)}
        >
          VIEW MORE ↓
        </button>
      </div>
    </>
  );
}
