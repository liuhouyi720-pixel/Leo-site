import Link from 'next/link';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getHomeContent, getSortedArticles } from '@/lib/content';

export default async function HomePage() {
  const [home, sortedArticles] = await Promise.all([
    getHomeContent(),
    getSortedArticles(),
  ]);

  const latest = sortedArticles.slice(0, home.latestPerspectives.count);

  return (
    <>
      <SiteHeader activePage="home" ctaMode="resume" />

      <main className="page-main">
        <section className="hero hero-home-full">
          <img src={home.hero.image.src} alt={home.hero.image.alt} />
          <div className="hero-overlay" />
          <div className="hero-copy">
            <h1>{home.hero.title}</h1>
            <p>{home.hero.description}</p>
            <div className="hero-actions">
              {home.hero.actions.map((action) => (
                <Link
                  key={action.href}
                  className={action.variant === 'light' ? 'btn-light' : 'btn'}
                  href={action.href}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section container">
          <h2>{home.currentFocus.heading}</h2>
          <div className="grid-3">
            {home.currentFocus.cards.map((card) => (
              <article key={card.title} className="card">
                <img src={card.image.src} alt={card.image.alt} />
                <div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section container split">
          <div>
            <h2>{home.howIWork.heading}</h2>
            <div className="stack">
              {home.howIWork.items.map((item) => (
                <div key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
            <div
              className="hero-actions"
              style={{ justifyContent: 'flex-start', marginTop: '40px' }}
            >
              {home.howIWork.actions.map((action) => (
                <Link
                  key={action.href}
                  className={action.variant === 'light' ? 'btn-light' : 'btn'}
                  href={action.href}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="split-image">
            <img
              src={home.howIWork.image.src}
              alt={home.howIWork.image.alt}
              width={home.howIWork.image.width}
              height={home.howIWork.image.height}
              loading="lazy"
              decoding="async"
              style={{ height: 'auto' }}
            />
          </div>
        </section>

        <section className="section container">
          <h2>{home.latestPerspectives.heading}</h2>
          <div id="latest-perspectives" className="grid-4">
            {latest.map((item) => {
              const dateText = new Date(`${item.date}T00:00:00`).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });
              const href = `/article/${encodeURIComponent(item.id)}`;
              return (
                <article key={item.id} className="card">
                  <Link href={href}>
                    <img src={item.imageUrl} alt={item.title} />
                  </Link>
                  <div>
                    <h3>
                      <Link href={href}>{item.title}</Link>
                    </h3>
                    <p>{dateText}</p>
                    <p>{item.summary}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="cta-strip section">
          <div className="container">
            <h2 style={{ margin: 0 }}>{home.ctaStrip.heading}</h2>
            <div className="hero-actions" style={{ marginTop: 0 }}>
              {home.ctaStrip.actions.map((action) =>
                action.href.startsWith('mailto:') ? (
                  <a
                    key={action.href}
                    className={action.variant === 'light' ? 'btn-light' : 'btn'}
                    href={action.href}
                  >
                    {action.label}
                  </a>
                ) : (
                  <Link
                    key={action.href}
                    className={action.variant === 'light' ? 'btn-light' : 'btn'}
                    href={action.href}
                  >
                    {action.label}
                  </Link>
                )
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter withSectionClass={false} variant="home" />
    </>
  );
}
