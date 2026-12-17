'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { SiteConfig } from '@/lib/types';

const destinations = [
  ['Index', '/'],
  ['Projects', '/projects'],
  ['Perspectives', '/perspectives'],
  ['Gallery', '/gallery'],
  ['About', '/who-am-i'],
];

function Intro() {
  const overlay = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = overlay.current;
    if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      if (node.hidden && sessionStorage.getItem('fiber-loaded')) return;
      sessionStorage.setItem('fiber-loaded', '1');
    } catch {
      return;
    }
    const counter = node.querySelector('output')!;
    const start = performance.now();
    node.hidden = false;
    let frame: number;
    const update = (now: number) => {
      const progress = Math.max(0, Math.min(1, (now - start) / 850));
      node.style.setProperty('--progress', String(progress));
      counter.textContent = Math.round(progress * 100) + '%';
      if (progress < 1) frame = requestAnimationFrame(update);
      else {
        node.classList.add('finished');
      }
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="intro" ref={overlay} hidden aria-hidden="true">
      <h3>Leo Liu</h3>
      <div />
      <output>0%</output>
    </div>
  );
}

export function SiteHeader({ site }: { site: SiteConfig }) {
  const clock = useRef<HTMLTimeElement>(null);
  const path = usePathname();
  const active = path.startsWith('/article')
    ? '/perspectives'
    : path === '/my-experience'
      ? '/who-am-i'
      : path;
  useEffect(() => {
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Chicago',
      hour: '2-digit',
      minute: '2-digit',
    });
    const update = () => {
      if (clock.current) clock.current.textContent = time.format(new Date());
    };
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <Intro />
      <header className="masthead">
        <div className="identity">
          <span>
            <time ref={clock} /> Urbana
          </span>
          <Link href="/">Houyi (Leo) Liu</Link>
        </div>
        <Link className="monogram" href="/" aria-label="Houyi Liu home">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
            <path d="M1 2h4v8h3V2h4v20H8v-8H5v8H1zM14 2h4v16h5v4h-9z" />
          </svg>
        </Link>
        <nav aria-label="Contact">
          <a href={site.linkedinUrl} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={site.resumePath} target="_blank" rel="noreferrer">
            Resume
          </a>
          <a href={'mailto:' + site.contactEmail}>Email</a>
        </nav>
      </header>
      <nav className="dock" aria-label="Main">
        {destinations.map(([label, href]) => (
          <Link key={href} href={href} aria-current={active === href ? 'page' : undefined}>
            {href === '/perspectives' ? (
              <>
                <span className="long-name">{label}</span>
                <span className="short-name">Essays</span>
              </>
            ) : (
              label
            )}
          </Link>
        ))}
      </nav>
    </>
  );
}
