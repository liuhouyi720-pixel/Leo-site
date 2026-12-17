import Link from 'next/link';
import { Showcase } from '@/components/Showcase';
import { MediaCard, projectImage } from '@/components/MediaCard';
import { getProjects, getSortedArticles } from '@/lib/content';

export default async function HomePage() {
  const [projects, articles] = await Promise.all([getProjects(), getSortedArticles()]);
  const featured = projects
    .filter((item) => item.featured || item.detailUrl)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);
  const work = featured.map((project) => (
    <MediaCard
      key={project.id}
      href={'/projects?id=' + project.id}
      image={projectImage(project)?.src}
      title={project.title}
      meta="Project"
    />
  ));
  const writing = articles
    .slice(0, 8 - work.length)
    .map((article) => (
      <MediaCard
        key={article.id}
        href={'/article/' + encodeURIComponent(article.id)}
        image={article.imageUrl}
        title={article.title}
        portrait={article.imageOrientation === 'portrait'}
        meta="Essay"
      />
    ));
  const cards = work.flatMap((project, i) => (writing[i] ? [project, writing[i]] : [project]));
  cards.push(...writing.slice(work.length));

  return (
    <main className="home">
      <section className="hero">
        <h1>
          Houyi (Leo) Liu builds analytics, financial models, and applied AI tools translated into
          clear decisions.
        </h1>
        <div>
          <Link href="/projects">View all projects →</Link>
          <Link href="/perspectives">Read perspectives →</Link>
        </div>
      </section>
      <Showcase>{cards}</Showcase>
    </main>
  );
}
