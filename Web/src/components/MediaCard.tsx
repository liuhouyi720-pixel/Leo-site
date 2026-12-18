import { responsive } from '@/lib/media';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ArticleItem, ProjectItem } from '@/lib/types';

export function projectImage(project: ProjectItem) {
  if (project.cover) return project.cover;
  if (project.id === 'green-ma-thesis')
    return {
      src: '/projects/green-ma-thesis/assets/abstract-preview.webp',
      alt: 'Thesis abstract',
      caption: 'Original thesis abstract',
    };
  const figure = project.figures[0];
  return figure && { ...figure, alt: figure.caption };
}

export function MediaCard({
  href,
  title,
  children,
  meta,
  summary,
}: {
  href: string;
  title: string;
  children: ReactNode;
  meta: string;
  summary?: string;
}) {
  return (
    <Link href={href} className="media-card" draggable={false}>
      {children}
      <div className="card-copy">
        <div>
          <span>{meta}</span>
          <h3>{title}</h3>
          {summary && (
            <p>
              <span>{summary}</span>
            </p>
          )}
        </div>
        <span className="card-arrow" aria-hidden="true">
          ↗
        </span>
      </div>
    </Link>
  );
}

export function ArticleCard({ article }: { article: ArticleItem }) {
  const languages = Object.keys(article.translations ?? {})
    .join(' / ')
    .toUpperCase();
  const date = new Date(article.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return (
    <MediaCard
      href={'/article/' + encodeURIComponent(article.id)}
      title={article.title}
      meta={[date, languages].filter(Boolean).join(' · ')}
      summary={article.summary}
    >
      {article.imageUrl && (
        <img
          {...responsive(article.imageUrl)}
          src={article.imageUrl}
          alt=""
          className={article.imageOrientation === 'portrait' ? 'portrait' : undefined}
          draggable={false}
          loading="lazy"
        />
      )}
    </MediaCard>
  );
}
