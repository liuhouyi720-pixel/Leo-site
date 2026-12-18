import type { Metadata } from 'next';
import { ArticleView, resolveArticleTranslation } from '@/components/ArticleView';
import { getArticles } from '@/lib/content';

interface ArticleQueryPageProps {
  searchParams: Promise<{ id?: string; lang?: string }>;
}

export async function generateMetadata({ searchParams }: ArticleQueryPageProps): Promise<Metadata> {
  const { id, lang } = await searchParams;
  const articles = await getArticles();
  const norm = String(id || '').trim().toLowerCase();
  const selected = articles.find((a) => a.id.toLowerCase() === norm) || (!norm ? articles[0] : undefined);
  if (!selected) return { title: "Article | Leo's Site" };
  const tr = resolveArticleTranslation(selected, lang);
  return { title: `${tr.title} | Leo's Site` };
}

export default async function ArticleQueryPage({ searchParams }: ArticleQueryPageProps) {
  const { id, lang } = await searchParams;
  return <ArticleView articleId={id} requestedLanguage={lang} />;
}

export const dynamic = 'force-dynamic';
