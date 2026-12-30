'use client';

import { useState } from 'react';
import styles from './portfolio.module.css';

const screens = [
  { id: 'spring', label: 'Spring', alt: 'The spring homepage with a wide navigation bar above the fireworks.' },
  { id: 'home', label: 'Redesign', alt: 'The new homepage with the same photograph filling the screen behind the floating navigation.' },
  { id: 'stack', label: 'Stack', alt: 'Gallery photos arranged in an overlapping diagonal stack.' },
  { id: 'grid', label: 'Grid', alt: 'The same Gallery with photographs tiled in rows.' },
];

export function ScreenTour() {
  const [screen, setScreen] = useState(screens[2]);

  return (
    <figure className={styles.tour}>
      <div className={styles.options} role="group" aria-label="Compare portfolio screenshots">
        {screens.map(item => (
          <button key={item.id} aria-pressed={item === screen} onClick={() => setScreen(item)}>
            {item.label}
          </button>
        ))}
      </div>
      <img src={`/projects/portfolio-2/${screen.id}.webp`} width="1360" height="816"
        loading="lazy" alt={screen.alt} />
      <figcaption aria-live="polite">{screen.alt}</figcaption>
    </figure>
  );
}

export function AgentSample({ markdown, json }: { markdown: string; json: string }) {
  const [format, setFormat] = useState<'Markdown' | 'JSON'>('Markdown');
  const path = format === 'Markdown' ? '/projects/portfolio-2.md' : '/api/agent/projects?slug=portfolio-2';
  return (
    <div className={styles.sample}>
      <div className={styles.options} role="group" aria-label="Project data format">
        {(['Markdown', 'JSON'] as const).map(item => (
          <button key={item} aria-pressed={format === item} onClick={() => setFormat(item)}>
            {item}
          </button>
        ))}
        <a href={path} target="_blank" rel="noreferrer">Open {format} →</a>
      </div>
      <pre key={path} tabIndex={0} aria-label={format + ' for Personal Portfolio 2.0'}>
        <code>{format === 'Markdown' ? markdown : json}</code>
      </pre>
    </div>
  );
}
