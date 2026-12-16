import type { Metadata } from 'next';
import { ArticleView, resolveArticleTranslation } from '@/components/ArticleView';
import { getArticles } from '@/lib/content';

interface ArticleDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
}

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((article) => ({ id: article.id }));
}

export async function generateMetadata({
  params,
  searchParams,
}: ArticleDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const { lang } = await searchParams;
  const articles = await getArticles();
  const norm = decodeURIComponent(id).trim().toLowerCase();
  const selected = articles.find((a) => a.id.toLowerCase() === norm) || articles[0];
  if (!selected) return { title: "Article | Leo's Site" };
  const tr = resolveArticleTranslation(selected, lang);
  return { title: `${tr.title} | Leo's Site` };
}

export default async function ArticleDetailPage({
  params,
  searchParams,
}: ArticleDetailPageProps) {
  const { id } = await params;
  const { lang } = await searchParams;
  return <ArticleView articleId={decodeURIComponent(id)} requestedLanguage={lang} />;
}
