import type { Metadata } from 'next';
import { PerspectivesBrowser } from '@/components/PerspectivesBrowser';
import { getSortedArticles } from '@/lib/content';
import '@/styles/perspectives.css';

export const metadata: Metadata = { title: "Perspectives | Leo's Site" };

export default async function PerspectivesPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const [articles, { view }] = await Promise.all([getSortedArticles(), searchParams]);
  return (
    <main className="perspectives-listing">
      <header>
        <h1>Perspectives</h1>
        <p>Latest reflections and essays.</p>
      </header>
      <PerspectivesBrowser articles={articles} expanded={view === 'all'} />
    </main>
  );
}

export const dynamic = 'force-dynamic';
