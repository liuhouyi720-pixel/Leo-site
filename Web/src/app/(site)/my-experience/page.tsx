import { getExperienceContent } from '@/lib/content';
import type { ExperienceEntry } from '@/lib/types';
import '@/styles/experience.css';

export const metadata = { title: "Experience | Leo's Site" };

function Timeline({ id, title, items }: { id: string; title: string; items: ExperienceEntry[] }) {
  return (
    <section className="split timeline" id={id}>
      <h2>{title}</h2>
      <div>
        {items.map((item) => (
          <article key={item.organization}>
            <small>
              <time dateTime={item.period[0].datetime}>{item.period[0].label}</time> –{' '}
              <time dateTime={item.period[1].datetime}>{item.period[1].label}</time>
              {item.periodSuffix && ' ' + item.periodSuffix} · {item.location}
            </small>
            <h3>{item.organization}</h3>
            <p className="role">{item.role}</p>
            {item.bullets && (
              <ul>
                {item.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
            {item.description && <p>{item.description}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}

export default async function MyExperiencePage() {
  const experience = await getExperienceContent();
  return (
    <main>
      <header className="page-intro">
        <h1>{experience.title}</h1>
        <p>{experience.intro}</p>
      </header>
      <Timeline id="work" title="Work experience" items={experience.work} />
      <Timeline id="education" title="Education" items={experience.education} />
    </main>
  );
}
