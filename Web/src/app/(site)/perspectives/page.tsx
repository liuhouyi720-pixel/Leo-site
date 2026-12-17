import type { Metadata } from 'next';
import { PerspectivesBrowser } from '@/components/PerspectivesBrowser';
import { getSortedArticles } from '@/lib/content';

export const metadata: Metadata = { title: "Perspectives | Leo's Site" };

export default async function PerspectivesPage() {
  const articles = await getSortedArticles();
  return (
    <main>
      <header className="page-intro">
        <h1>Perspectives</h1>
        <p>Reflections, essays, and field notes.</p>
      </header>
      <PerspectivesBrowser articles={articles} />
    </main>
  );
}
