import { responsive } from '@/lib/media';
import Link from 'next/link';
import { getHomeContent, getSortedArticles } from '@/lib/content';
import type { HomeAction } from '@/lib/types';
import '@/styles/home.css';

function HomeActions({ actions }: { actions: HomeAction[] }) {
  return (
    <div className="home-actions">
      {actions.map((action) => (
        <Link key={action.href} href={action.href} className={action.variant}>
          {action.label}
        </Link>
      ))}
    </div>
  );
}

export default async function HomePage() {
  const [home, articles] = await Promise.all([getHomeContent(), getSortedArticles()]);
  const { hero, currentFocus, howIWork, latestPerspectives, ctaStrip } = home;
  const dateFormat = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  return (
    <main className="home">
      <section className="home-hero">
        <img src={hero.image.src} alt={hero.image.alt} fetchPriority="high" />
        <div>
          <h1>{hero.title}</h1>
          <p>{hero.description}</p>
          <HomeActions actions={hero.actions} />
        </div>
      </section>

      <section className="home-section">
        <h2>{currentFocus.heading}</h2>
        <div className="home-focus">
          {currentFocus.cards.map((card) => (
            <Link key={card.href} href={card.href}>
              <img src={card.image.src} alt={card.image.alt} loading="lazy" />
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <span className="focus-link">
                {card.label}
                <svg aria-hidden="true" width="0.85em" height="0.85em" viewBox="0 0 20 20">
                  <path d="M4 16 16 4M4 4h12v12" stroke="currentColor" strokeWidth="1.7" fill="none" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section home-work">
        <div>
          <h2>{howIWork.heading}</h2>
          {howIWork.items.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
          <HomeActions actions={howIWork.actions} />
        </div>
        <figure>
          <img {...howIWork.image} alt={howIWork.image.alt} loading="lazy" />
          <figcaption>{howIWork.caption}</figcaption>
        </figure>
      </section>

      <section className="home-section">
        <h2>{latestPerspectives.heading}</h2>
        <div className="home-latest" id="latest-perspectives">
          {articles.slice(0, latestPerspectives.count).map((item) => (
            <Link key={item.id} href={'/article/' + encodeURIComponent(item.id)}>
              <img {...responsive(item.imageUrl)} src={item.imageUrl} alt={item.imageAlt || ''} loading="lazy" />
              <h3>{item.title}</h3>
              <time dateTime={item.date}>{dateFormat.format(new Date(item.date))}</time>
              <p>{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <div className="home-section">
          <h2>{ctaStrip.heading}</h2>
          <HomeActions actions={ctaStrip.actions} />
        </div>
      </section>
    </main>
  );
}

export const dynamic = 'force-dynamic';
