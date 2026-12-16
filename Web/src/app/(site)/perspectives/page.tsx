import type { Metadata } from 'next';
import { PerspectivesBrowser } from '@/components/PerspectivesBrowser';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getSortedArticles } from '@/lib/content';

export const metadata: Metadata = {
  title: "Perspectives | Leo's Site",
};

export default async function PerspectivesPage() {
  const articles = await getSortedArticles();

  return (
    <>
      <SiteHeader activePage="perspectives" ctaMode="resume" />

      <main className="container page-main">
        <section className="section perspectives-listing" style={{ marginTop: '40px' }}>
          <h1 className="page-title">Perspectives</h1>
          <p className="page-subtitle">Latest reflections and essays.</p>

          <PerspectivesBrowser articles={articles} />
        </section>
      </main>

      <SiteFooter variant="perspectives" />
    </>
  );
}
