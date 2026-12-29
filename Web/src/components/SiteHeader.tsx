'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { ViewToggle, ViewToggleFallback } from './ViewToggle';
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
  const dock = useRef<HTMLElement>(null);
  const path = usePathname();
  const active = path.startsWith('/article')
    ? '/perspectives'
    : path.startsWith('/projects/')
      ? '/projects'
      : path === '/my-experience'
        ? '/who-am-i'
        : path;

  useLayoutEffect(() => {
    const nav = dock.current!;
    const current = nav.querySelector<HTMLElement>('[aria-current]');
    if (!current) {
      delete nav.dataset.ready;
      return;
    }
    // Follow the actual label widths, including the shorter mobile label.
    const align = () => {
      nav.style.setProperty('--selection-x', current.offsetLeft + 'px');
      nav.style.setProperty('--selection-width', current.offsetWidth + 'px');
      nav.dataset.ready = '';
    };
    align();
    const observer = new ResizeObserver(align);
    for (const item of nav.children) observer.observe(item, { box: 'border-box' });
    return () => observer.disconnect();
  }, [active]);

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
        <div className="masthead-actions">
          <nav aria-label="Contact">
            <a href={site.linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={site.resumePath} target="_blank" rel="noreferrer">
              Resume
            </a>
            <a href={'mailto:' + site.contactEmail}>Email</a>
          </nav>
          <Suspense fallback={<ViewToggleFallback />}>
            <ViewToggle />
          </Suspense>
        </div>
      </header>
      <nav className="dock" aria-label="Main" ref={dock}>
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
