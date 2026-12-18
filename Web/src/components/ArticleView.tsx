import { notFound } from 'next/navigation';
import { readSnapshot } from '@/lib/cms/storage';
import Link from 'next/link';
import { ArticlePhotos } from './ArticlePhotos';
import { ArticleCard } from './MediaCard';
import { getArticles } from '@/lib/content';
import { renderMarkdownFile } from '@/lib/markdown';
import type { ArticleItem } from '@/lib/types';

const FALLBACK_IMAGE = '/perspectives/images/silicon-valley-fire-1.jpg';

function formatDate(value: string, language = 'en'): string {
  const locale =
    ({ en: 'en-US', fr: 'fr-FR', zh: 'zh-CN' } as Record<string, string>)[language] || 'en-US';
  return new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function normalizeId(value?: string): string {
  return String(value || '')
    .trim()
    .toLowerCase();
}

export function resolveArticleTranslation(article: ArticleItem, requestedLanguage?: string) {
  const translations = article.translations;
  if (!translations || typeof translations !== 'object') {
    return {
      language: 'en',
      label: 'English',
      title: article.title,
      summary: article.summary,
      imageAlt: article.imageAlt,
      imageCaption: article.imageCaption,
      markdownFile: article.markdownFile,
    };
  }

  const availableLanguages = Object.keys(translations);
  const fallbackLanguage =
    article.defaultLanguage && translations[article.defaultLanguage]
      ? article.defaultLanguage
      : availableLanguages[0];
  const req = normalizeId(requestedLanguage);
  const language = translations[req] ? req : fallbackLanguage;

  return {
    language,
    ...translations[language],
  };
}

interface ArticleViewProps {
  preview?: { article: ArticleItem; html: string };
  articleId?: string;
  requestedLanguage?: string;
}

export async function ArticleView({ preview, articleId, requestedLanguage }: ArticleViewProps) {
  const articles = await getArticles();
  const normalizedArticleId = normalizeId(articleId);
  const selected =
    preview?.article ??
    (normalizedArticleId
      ? articles.find((article) => normalizeId(article.id) === normalizedArticleId)
      : articles[0]);
  if (!selected) notFound();

  const translation = resolveArticleTranslation(selected, requestedLanguage);
  let renderedHtml = '<p>Unable to load the markdown content for this article.</p>';
  if (preview) renderedHtml = preview.html;
  else if (selected.revision) renderedHtml = (await readSnapshot(selected.revision)).html;
  else {
    try {
      renderedHtml = await renderMarkdownFile(translation.markdownFile);
      const heading = renderedHtml.match(/^<h1>([^<]+)<\/h1>/);
      if (heading && heading[1].trim() === translation.title.trim()) {
        renderedHtml = renderedHtml.slice(heading[0].length);
      }
    } catch {
      // Fallback message already set above.
    }
  }

  const imageAlt = translation.imageAlt || selected.imageAlt || translation.title;
  const imageCaption = translation.imageCaption || selected.imageCaption || '';
  const translations = selected.translations;
  const hasMultipleLanguages = Boolean(translations && Object.keys(translations).length >= 2);

  const galleryImages = selected.galleryImages ?? [];
  const related = articles.filter((article) => article.id !== selected.id).slice(0, 3);
  return (
    <main className="article-page">
      <article className="reader" lang={translation.language}>
        <div className="reader-rail">
          <header className="article-head">
            <div className="article-meta">
              <Link className="back" href="/perspectives?view=all">
                ← Perspectives
              </Link>
              <time dateTime={selected.date}>
                {formatDate(selected.date, translation.language)}
              </time>
              {hasMultipleLanguages && translations && (
                <nav
                  id="article-language-switcher"
                  className="article-language-switcher"
                  aria-label="Article language"
                >
                  <div
                    className="article-language-options"
                    role="group"
                    aria-label="Choose article language"
                  >
                    {Object.entries(translations).map(([language, tr]) => {
                      const isActive = language === translation.language;
                      const href = `/article/${encodeURIComponent(selected.id)}?lang=${encodeURIComponent(language)}`;
                      return (
                        <Link
                          key={language}
                          className={`article-language-link${isActive ? ' is-active' : ''}`}
                          href={href}
                          lang={language}
                          aria-current={isActive ? 'page' : undefined}
                        >
                          {tr.label || language.toUpperCase()}
                        </Link>
                      );
                    })}
                  </div>
                </nav>
              )}
            </div>
            <h1 id="article-title">{translation.title}</h1>
            <p className="lead">{translation.summary}</p>
          </header>
          <ArticlePhotos
            key={selected.id + ':' + translation.language}
            language={translation.language}
            cover={{
              src: selected.imageUrl || FALLBACK_IMAGE,
              alt: imageAlt,
              caption: imageCaption,
            }}
          />
        </div>
        <div className="reading-column">
          <section
            id="article-content"
            className="article-content"
            lang={translation.language}
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />

          {galleryImages.length > 0 && (
            <section id="article-gallery" className="article-gallery">
              {galleryImages.map((image) => (
                <img key={image.src} src={image.src} alt={image.alt || selected.title} />
              ))}
            </section>
          )}
        </div>
      </article>
      <section className="related">
        <h2>Related articles</h2>
        <div className="media-grid">
          {related.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </section>
    </main>
  );
}
