'use client';

import { useState } from 'react';
import type { ArticleItem } from '@/lib/types';
import { ArticleCard } from './MediaCard';

export function PerspectivesBrowser({ articles }: { articles: ArticleItem[] }) {
  const [count, setCount] = useState(4);
  return (
    <>
      <section className="media-grid" aria-live="polite">
        {articles.length === 0 && <p>No articles available.</p>}
        {articles.slice(0, count).map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </section>
      {articles.length > count && (
        <button className="load-more" onClick={() => setCount(count + 8)}>
          Load more ({articles.length - count} remaining)
        </button>
      )}
    </>
  );
}
