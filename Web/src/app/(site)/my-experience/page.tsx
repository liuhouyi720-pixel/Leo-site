import type { Metadata } from 'next';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getExperienceContent } from '@/lib/content';
import '@/styles/experience.css';

export const metadata: Metadata = {
  title: "Experience | Leo's Site",
};

export default async function MyExperiencePage() {
  const experience = await getExperienceContent();

  return (
    <div className="experience-page">
      <SiteHeader activePage="experience" ctaMode="contact" />

      <main className="container page-main">
        <header className="experience-intro">
          <p className="experience-meta">{experience.eyebrow}</p>
          <h1>{experience.title}</h1>
          <p>{experience.intro}</p>
        </header>

        <section className="experience-section" aria-labelledby="work">
          <h2 id="work">Work experience</h2>
          <div className="timeline">
            {experience.work.map((item) => (
              <article key={item.organization}>
                <p className="experience-meta">
                  <time dateTime={item.period[0].datetime}>{item.period[0].label}</time> &ndash;{' '}
                  <time dateTime={item.period[1].datetime}>{item.period[1].label}</time> &middot;{' '}
                  {item.location}
                </p>
                <h3>{item.organization}</h3>
                <p className="role">{item.role}</p>
                {item.bullets ? (
                  <ul>
                    {item.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : (
                  item.description && <p>{item.description}</p>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="experience-section" aria-labelledby="education">
          <h2 id="education">Education</h2>
          <div className="timeline">
            {experience.education.map((item) => (
              <article key={item.organization}>
                <p className="experience-meta">
                  <time dateTime={item.period[0].datetime}>{item.period[0].label}</time> &ndash;{' '}
                  <time dateTime={item.period[1].datetime}>{item.period[1].label}</time>
                  {item.periodSuffix ? ` ${item.periodSuffix}` : ''} &middot; {item.location}
                </p>
                <h3>{item.organization}</h3>
                <p className="role">{item.role}</p>
                {item.description && <p>{item.description}</p>}
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter variant="experience" />
    </div>
  );
}
