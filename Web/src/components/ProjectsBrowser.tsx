'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { ProjectItem } from '@/lib/types';

const FALLBACK_IMAGE = '/image/IMG_2191.jpg';

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

interface ProjectsBrowserProps {
  projects: ProjectItem[];
}

export function ProjectsBrowser({ projects }: ProjectsBrowserProps) {
  const [activeTag, setActiveTag] = useState<string>('All');

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const target = document.getElementById(hash);
    if (target) {
      target.scrollIntoView();
    }
  }, []);

  const tagCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const project of projects) {
      for (const tag of project.tags) {
        map.set(tag, (map.get(tag) || 0) + 1);
      }
    }
    return map;
  }, [projects]);

  const allTags = useMemo(() => ['All', ...tagCounts.keys()], [tagCounts]);

  const filtered = useMemo(() => {
    return projects
      .filter((project) => activeTag === 'All' || project.tags.includes(activeTag))
      .sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }, [projects, activeTag]);

  return (
    <section className="projects-library" aria-labelledby="library-title">
      <div className="projects-toolbar">
        <h2 id="library-title">Explore the work</h2>
        <p id="project-count" role="status" aria-live="polite">
          {filtered.length} of {projects.length} projects
        </p>
      </div>

      <div id="tag-filter" className="tag-filter" role="group" aria-label="Filter projects by topic">
        {allTags.map((tag) => {
          const active = activeTag === tag;
          const count = tag === 'All' ? projects.length : tagCounts.get(tag) || 0;
          const disabled = tag !== 'All' && count === 0;

          return (
            <button
              key={tag}
              type="button"
              className={`tag-pill${active ? ' is-active' : ''}`}
              aria-pressed={active}
              disabled={disabled}
              onClick={() => setActiveTag(tag)}
            >
              <span>{tag}</span>
              <small>{count}</small>
            </button>
          );
        })}
      </div>

      <div id="all-projects-grid" className="projects-grid">
        {filtered.length === 0 ? (
          <p className="empty-state">No projects match this topic. Try selecting All.</p>
        ) : (
          filtered.map((project) => {
            const detailSections = [
              ['Problem', project.problem],
              ['Approach', project.approach],
              ['Results', project.results],
              ['Why this matters', project.meaning],
            ].filter(([, text]) => Boolean(text));

            return (
              <article
                key={project.id}
                className={`work-card${project.featured ? ' work-card-featured' : ''}`}
                id={project.id}
              >
                <div className="work-card-overview">
                  <div className="work-card-copy">
                    <div className="work-card-meta">
                      <p className="projects-eyebrow">
                        {project.featuredCluster ||
                          (project.featured ? 'Featured project / Live demo' : 'Selected project')}
                      </p>
                      <span className="status-chip">{project.status}</span>
                    </div>
                    <h2>{project.title}</h2>
                    <p className="project-subtitle">{project.subtitle}</p>
                    <p className="project-one-liner">{project.oneLiner}</p>
                    <div className="tag-row">
                      {project.tags.map((tag) => (
                        <span key={tag} className="inline-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="work-card-bottom">
                      <p className="project-date">
                        <time dateTime={project.date}>
                          {project.dateLabel ? project.dateLabel : formatDate(project.date)}
                        </time>
                      </p>
                      <div className="work-card-actions">
                        {project.detailUrl && (
                          <Link className="project-demo-link" href={project.detailUrl}>
                            {project.detailLabel} <span aria-hidden="true">→</span>
                            <span className="sr-only">: {project.title}</span>
                          </Link>
                        )}
                        {project.demoUrl && (
                          <a
                            className="project-demo-link"
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View live demo <span aria-hidden="true">↗</span>
                            <span className="sr-only">: {project.title} (opens in a new tab)</span>
                          </a>
                        )}
                        {project.downloads.map((item) => (
                          <a
                            key={item.path}
                            className="project-report-link"
                            href={item.path}
                            target="_blank"
                            rel="noopener"
                          >
                            {item.label} <span aria-hidden="true">↗</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                  {project.cover && (
                    <figure className="work-card-cover">
                      <img
                        src={project.cover.src}
                        alt={project.cover.alt}
                        width={1600}
                        height={960}
                        fetchPriority={project.featured ? 'high' : undefined}
                      />
                      <figcaption>{project.cover.caption}</figcaption>
                    </figure>
                  )}
                </div>

                <details className="project-details">
                  <summary>
                    Explore project <span aria-hidden="true">+</span>
                  </summary>
                  <div className="project-details-content">
                    <div className="project-info-grid">
                      {detailSections.map(([title, text]) => (
                        <div key={title} className="detail-block">
                          <h3>{title}</h3>
                          <p>{text}</p>
                        </div>
                      ))}
                    </div>

                    {project.metrics.length > 0 && (
                      <div className="detail-block">
                        <h3>Key Metrics</h3>
                        <div className="metric-grid">
                          {project.metrics.map((item) => (
                            <article key={item.label} className="metric-chip">
                              <span className="metric-label">{item.label}</span>
                              <strong className="metric-value">{item.value}</strong>
                              <p className="metric-note">{item.note}</p>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}

                    {project.methods.length > 0 && (
                      <div className="detail-block">
                        <h3>Methods</h3>
                        <div className="method-list">
                          {project.methods.map((method) => (
                            <article key={method.name} className="method-item">
                              <h4>{method.name}</h4>
                              <p>{method.explain}</p>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}

                    {project.figures.length > 0 && (
                      <div className="detail-block">
                        <h3>Figures</h3>
                        <div className="figure-grid">
                          {project.figures.map((fig) => (
                            <figure key={fig.src} className="figure-card">
                              <img
                                src={fig.src || FALLBACK_IMAGE}
                                alt={fig.caption || project.title}
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = FALLBACK_IMAGE;
                                }}
                              />
                              <figcaption>
                                <p>{fig.caption}</p>
                                <span>{fig.source}</span>
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      </div>
                    )}

                    {project.glossary.length > 0 && (
                      <div className="detail-block">
                        <h3>Glossary</h3>
                        <div className="glossary-list">
                          {project.glossary.map((item) => (
                            <div key={item.term} className="glossary-row">
                              <strong>{item.term}</strong>
                              <p>{item.explain}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {project.downloads.length > 0 && (
                      <div className="detail-block">
                        <h3>Source Material</h3>
                        <div className="download-row">
                          {project.downloads.map((item) => (
                            <a
                              key={item.path}
                              className="download-btn"
                              href={item.path}
                              target="_blank"
                              rel="noopener"
                            >
                              {item.label || 'Open File'}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </details>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
