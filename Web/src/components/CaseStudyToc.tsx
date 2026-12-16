'use client';

import { useEffect, useState } from 'react';

interface TocItem {
  id: string;
  label: string;
}

const ITEMS: TocItem[] = [
  { id: 'opening', label: 'The competition' },
  { id: 'challenge', label: 'The challenge' },
  { id: 'research', label: 'Industry research' },
  { id: 'model', label: 'Financial modeling' },
  { id: 'ai', label: 'Working with AI' },
  { id: 'team', label: 'Teamwork' },
  { id: 'care', label: 'Profit and patient care' },
  { id: 'business', label: 'The role of business' },
  { id: 'thanks', label: 'Acknowledgments' },
];

export function CaseStudyToc() {
  const [activeId, setActiveId] = useState<string>('opening');

  useEffect(() => {
    const sections = ITEMS.map((item) => document.getElementById(item.id));

    const markChapter = () => {
      const atEnd =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atEnd) {
        setActiveId(ITEMS[ITEMS.length - 1].id);
        return;
      }
      let activeIdx = 0;
      for (let i = 0; i < sections.length; i += 1) {
        const el = sections[i];
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.3) {
          activeIdx = i;
        }
      }
      setActiveId(ITEMS[activeIdx].id);
    };

    window.addEventListener('scroll', markChapter, { passive: true });
    window.addEventListener('resize', markChapter);
    markChapter();

    return () => {
      window.removeEventListener('scroll', markChapter);
      window.removeEventListener('resize', markChapter);
    };
  }, []);

  return (
    <nav className="contents" aria-label="In this reflection">
      <p className="label">In this reflection</p>
      {ITEMS.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          aria-current={activeId === item.id ? 'location' : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}
