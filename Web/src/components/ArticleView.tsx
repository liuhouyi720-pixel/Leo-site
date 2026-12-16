import Link from 'next/link';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getArticles } from '@/lib/content';
import { renderMarkdownFile } from '@/lib/markdown';
import type { ArticleItem } from '@/lib/types';

const FALLBACK_IMAGE = '/perspectives/images/silicon-valley-fire-1.jpg';

function formatDate(value: string, language = 'en'): string {
  const locale = ({ en: 'en-US', fr: 'fr-FR', zh: 'zh-CN' } as Record<string, string>)[language] || 'en-US';
  return new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function normalizeId(value?: string): string {
  return String(value || '').trim().toLowerCase();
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
  articleId?: string;
  requestedLanguage?: string;
}

export async function ArticleView({ articleId, requestedLanguage }: ArticleViewProps) {
  const articles = await getArticles();
  const normalizedArticleId = normalizeId(articleId);
  const selected =
    articles.find((article) => normalizeId(article.id) === normalizedArticleId) || articles[0];

  if (!selected) {
    return (
      <>
        <SiteHeader activePage="perspectives" ctaMode="resume" />
        <main className="container page-main article-layout">
          <section className="article-head">
            <h1 id="article-title">Article not found</h1>
            <p id="article-subtitle">No article metadata is available.</p>
          </section>
        </main>
        <SiteFooter variant="article" />
      </>
    );
  }

  const translation = resolveArticleTranslation(selected, requestedLanguage);
  let renderedHtml = '<p>Unable to load the markdown content for this article.</p>';
  try {
    renderedHtml = await renderMarkdownFile(translation.markdownFile);
  } catch {
    // Fallback message already set above.
  }

  const imageAlt = translation.imageAlt || selected.imageAlt || translation.title;
  const imageCaption = translation.imageCaption || selected.imageCaption || '';
  const translations = selected.translations;
  const hasMultipleLanguages = Boolean(translations && Object.keys(translations).length >= 2);

  const galleryImages = Array.isArray(selected.galleryImages)
    ? selected.galleryImages
    : [
        { src: '/perspectives/images/silicon-valley-fire-1.jpg', alt: 'Gallery image 1' },
        { src: '/perspectives/images/silicon-valley-fire-3.jpg', alt: 'Gallery image 2' },
      ];

  const related = articles.filter((article) => article.id !== selected.id).slice(0, 3);

  return (
    <>
      <SiteHeader activePage="perspectives" ctaMode="resume" />

      <main className="container page-main article-layout" lang={translation.language}>
        <section className="article-head">
          <h1 id="article-title">{translation.title}</h1>
          <p id="article-subtitle">
            {formatDate(selected.date, translation.language)} - {translation.summary}
          </p>
        </section>

        {hasMultipleLanguages && translations && (
          <nav
            id="article-language-switcher"
            className="article-language-switcher"
            aria-label="Article language"
          >
            <div className="article-language-options" role="group" aria-label="Choose article language">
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

        <figure
          className={`article-lead-image${
            selected.imageOrientation === 'portrait' ? ' article-lead-image--portrait' : ''
          }`}
        >
          <img
            id="article-image"
            src={selected.imageUrl || FALLBACK_IMAGE}
            alt={imageAlt}
          />
          {imageCaption && <figcaption id="article-image-caption">{imageCaption}</figcaption>}
        </figure>

        <section
          id="article-content"
          className="article-content"
          lang={translation.language}
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />

        {galleryImages.length > 0 && (
          <section id="article-gallery" className="duo section article-gallery">
            {galleryImages.slice(0, 2).map((image) => (
              <img
                key={image.src}
                src={image.src}
                alt={image.alt || selected.title}
              />
            ))}
          </section>
        )}

        <section className="section">
          <h2 style={{ fontSize: '40px' }}>Related articles or posts</h2>
          <div id="related-grid" className="related-grid">
            {related.map((article) => (
              <article key={article.id} className="related-card">
                <Link href={`/article/${encodeURIComponent(article.id)}`}>
                  <img src={article.imageUrl || FALLBACK_IMAGE} alt={article.title} />
                </Link>
                <h3>
                  <Link href={`/article/${encodeURIComponent(article.id)}`}>{article.title}</Link>
                </h3>
                <p>{formatDate(article.date)}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter variant="article" />
    </>
  );
}
