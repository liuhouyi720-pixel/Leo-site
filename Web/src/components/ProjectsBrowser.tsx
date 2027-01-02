'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ProjectItem } from '@/lib/types';
import { MediaCard, projectImage } from './MediaCard';

function dateLabel(project: ProjectItem) {
  return (
    project.dateLabel ||
    new Date(project.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    })
  );
}

function ProjectCover({ project }: { project: ProjectItem }) {
  const src = project.listingImage || projectImage(project)?.src;
  if (!src) return null;
  if (project.id === 'maodie' && project.listingImage) {
    return (
      <div className="maodie-strip" aria-hidden="true">
        {[0, 2, 4].map((row) => (
          <span
            key={row}
            style={{ backgroundImage: `url(${src})`, backgroundPositionY: `${row * 10}%` }}
          />
        ))}
      </div>
    );
  }
  return <img className={project.id} src={src} alt="" draggable={false} loading="lazy" />;
}

export function ProjectsBrowser({ projects, id }: { projects: ProjectItem[]; id?: string }) {
  const [activeTag, setActiveTag] = useState('All');
  useEffect(() => {
    function openLegacyProject() {
      const hash = window.location.hash.slice(1);
      if (projects.some((project) => project.id === hash)) {
        // Drop the legacy fragment so returning to the list doesn't reopen the case.
        window.location.replace('/projects?id=' + encodeURIComponent(hash));
      }
    }
    if (!id) openLegacyProject();
    window.addEventListener('hashchange', openLegacyProject);
    return () => window.removeEventListener('hashchange', openLegacyProject);
  }, [id, projects]);
  const index = projects.findIndex((item) => item.id === id);
  if (index >= 0)
    return (
      <ProjectDetail
        key={projects[index].id}
        project={projects[index]}
        next={projects[(index + 1) % projects.length]}
      />
    );
  const counts = new Map([['All', projects.length]]);
  for (const project of projects) {
    for (const tag of project.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const filtered = projects.filter((p) => activeTag === 'All' || p.tags.includes(activeTag));

  return (
    <>
      <header className="page-intro">
        <h1>Projects</h1>
        <p>Turning data into a clearer view of the game, the economy, and everyday decisions.</p>
      </header>
      <div className="filters" role="group" aria-label="Filter projects by topic">
        {Array.from(counts, ([tag, count]) => (
          <button key={tag} aria-pressed={tag === activeTag} onClick={() => setActiveTag(tag)}>
            {tag} <sup>{count}</sup>
          </button>
        ))}
      </div>
      <section className="media-grid projects-grid" aria-live="polite">
        {filtered.map((project) => (
          <MediaCard
            key={project.id}
            href={'/projects?id=' + project.id}
            title={project.title}
            meta={dateLabel(project) + ' · ' + project.status}
          >
            <ProjectCover project={project} />
          </MediaCard>
        ))}
      </section>
      <a className="project-credits" href="/projects/covers/credits.txt">
        Image credits
      </a>
    </>
  );
}

function ProjectDetail({ project, next }: { project: ProjectItem; next: ProjectItem }) {
  const cover = projectImage(project);
  const narrative = [
    ['Problem', project.problem],
    ['Approach', project.approach],
    ['Results', project.results],
    ['Why this matters', project.meaning],
  ];
  const metadata = [
    ['Status', project.status],
    ['Date', dateLabel(project)],
    ['Topics', project.tags.join(', ')],
    ['Cluster', project.featuredCluster],
  ];
  const lists = [
    { title: 'Key metrics', rows: project.metrics.map((m) => [m.label, m.value, m.note]) },
    { title: 'Methods', rows: project.methods.map((m) => [m.name, m.explain]) },
    { title: 'Glossary', rows: project.glossary.map((g) => [g.term, g.explain]) },
  ];
  return (
    <article className="split project-detail">
      <div className="project-copy">
        <Link className="back" href="/projects">
          ← All projects
        </Link>
        <h1>{project.title}</h1>
        <p className="lead">{project.subtitle}</p>
        <div className="actions">
          {project.video && (
            <a className="button jump-to-demo" href="#demo">
              Watch demo ↓
            </a>
          )}
          {project.cover?.href && (
            <a className="button" href={project.cover.href} target="_blank" rel="noreferrer">
              View poster ↗
            </a>
          )}
          {project.detailUrl && (
            <Link className="button" href={project.detailUrl}>
              {project.detailLabel} →
            </Link>
          )}
          {project.demoUrl && (
            <a className="button" href={project.demoUrl} target="_blank" rel="noreferrer">
              View live demo ↗
            </a>
          )}
        </div>
        <p>{project.oneLiner}</p>
        {narrative.map(
          ([label, value]) =>
            value && (
              <section key={label}>
                <h2>{label}</h2>
                <p>{value}</p>
              </section>
            ),
        )}
        <dl>
          {metadata.map(
            ([label, value]) =>
              value && (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ),
          )}
        </dl>
        {lists.map(
          ({ title, rows }) =>
            rows.length > 0 && (
              <section key={title}>
                <h2>{title}</h2>
                {rows.map(([name, text, note]) => (
                  <div className="detail-row" key={name}>
                    <h4>{name}</h4>
                    <p>{text}</p>
                    {note && <small>{note}</small>}
                  </div>
                ))}
              </section>
            ),
        )}
        {project.downloads.length > 0 && (
          <section>
            <h2>Source material / Downloads</h2>
            {project.downloads.map((file) => (
              <a className="detail-row" key={file.path} href={file.path} download>
                {file.label} ↓
              </a>
            ))}
          </section>
        )}
        <Link className="next-project" href={'/projects?id=' + next.id}>
          Next project → <span>{next.title}</span>
        </Link>
      </div>
      <div className="plates">
        {project.video && (
          <figure id="demo">
            <video
              controls
              playsInline
              preload="none"
              poster={project.video.poster}
              src={project.video.src}
              aria-label={project.video.caption}
            />
            <figcaption>{project.video.caption}</figcaption>
          </figure>
        )}
        {cover && project.figures.every((fig) => fig.src !== cover.src) && (
          <figure>
            {project.cover?.href ? (
              <a href={project.cover.href} target="_blank" rel="noreferrer">
                <img src={cover.src} alt={cover.alt} />
              </a>
            ) : (
              <img src={cover.src} alt={cover.alt} />
            )}
            <figcaption>{cover.caption}</figcaption>
          </figure>
        )}
        {project.figures.map((figure) => (
          <figure key={figure.src}>
            <img src={figure.src} alt={figure.caption} loading="lazy" />
            <figcaption>{[figure.caption, figure.source].filter(Boolean).join(' · ')}</figcaption>
          </figure>
        ))}
      </div>
    </article>
  );
}
