'use client';

import { useEffect, useState } from 'react';

const OUTCOMES = {
  '2023': { committed: 36930.21, realized: 52551.62 },
  '2024': { committed: 34342.46, realized: 65439.99 },
} as const;

const CHART_MAXIMUM = 700;

function formatVal(value: number): string {
  return value.toFixed(2);
}

export function ThesisChart() {
  const [year, setYear] = useState<'2023' | '2024'>('2023');

  const { committed, realized } = OUTCOMES[year];
  const committedMillions = committed / 100;
  const realizedMillions = realized / 100;
  const rate = formatVal((realized / committed) * 100);
  const committedPct = `${(committedMillions / CHART_MAXIMUM) * 100}%`;
  const realizedPct = `${(realizedMillions / CHART_MAXIMUM) * 100}%`;
  const surplus = formatVal(realizedMillions - committedMillions);

  return (
    <div className="evidence-card">
      <div className="chart-header">
        <div>
          <h3>Committed vs. realized net profit</h3>
          <p>Target company · RMB million</p>
        </div>
        <div className="year-switch" role="group" aria-label="Select reporting year">
          <button
            type="button"
            data-year="2023"
            aria-pressed={year === '2023'}
            onClick={() => setYear('2023')}
          >
            2023
          </button>
          <button
            type="button"
            data-year="2024"
            aria-pressed={year === '2024'}
            onClick={() => setYear('2024')}
          >
            2024
          </button>
        </div>
      </div>

      <div id="year-result" aria-live="polite" aria-atomic="true">
        <div className="fulfillment">
          <strong id="fulfillment-rate">
            {rate}
            <span>%</span>
          </strong>
          <div>
            <b>of the commitment fulfilled</b>
            <span id="year-caption">{year} reporting year</span>
          </div>
        </div>
        <div
          className="bar-chart"
          role="img"
          id="profit-chart"
          aria-label={`${year}: committed net profit RMB ${formatVal(committedMillions)} million; realized net profit RMB ${formatVal(realizedMillions)} million; fulfillment ${rate} percent.`}
        >
          <div className="bar-label">
            <span>Committed</span>
            <strong id="committed-value">{formatVal(committedMillions)}</strong>
          </div>
          <div className="bar-track">
            <div id="committed-bar" className="bar committed" style={{ width: committedPct }} />
          </div>
          <div className="bar-label">
            <span>Realized</span>
            <strong id="realized-value">{formatVal(realizedMillions)}</strong>
          </div>
          <div className="bar-track">
            <div id="realized-bar" className="bar realized" style={{ width: realizedPct }} />
          </div>
          <div className="chart-axis">
            <span>0</span>
            <span>350</span>
            <span>700</span>
          </div>
        </div>
        <p className="surplus" id="surplus">
          RMB {surplus} million above the committed net profit.
        </p>
      </div>

      <p className="chart-note">
        Fulfillment = realized net profit ÷ committed net profit × 100. Both years use the same
        chart scale.{' '}
        <a
          href="/projects/green-ma-thesis/green-ma-performance-commitments-zh.pdf#page=17"
          target="_blank"
          rel="noopener"
        >
          Source: §3.3.2, PDF p. 17 ↗
        </a>
      </p>

      <details className="data-details">
        <summary>View both years of data</summary>
        <div className="table-wrap">
          <table>
            <caption>Target-company net profit (RMB million)</caption>
            <thead>
              <tr>
                <th scope="col">Year</th>
                <th scope="col">Committed</th>
                <th scope="col">Realized</th>
                <th scope="col">Fulfillment</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">2023</th>
                <td>369.30</td>
                <td>525.52</td>
                <td>142.30%</td>
              </tr>
              <tr>
                <th scope="row">2024</th>
                <td>343.42</td>
                <td>654.40</td>
                <td>190.55%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

const THESIS_SECTIONS = [
  { id: 'question', num: '01', label: 'The question' },
  { id: 'evidence', num: '02', label: 'The evidence' },
  { id: 'mechanisms', num: '03', label: 'Four mechanisms' },
  { id: 'evaluation', num: '04', label: 'Beyond fulfillment' },
  { id: 'takeaways', num: '05', label: 'What I take from it' },
  { id: 'paper', num: '06', label: 'Read the thesis' },
];

export function ThesisToc() {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-5% 0px -65% 0px', threshold: 0 }
    );

    const els = document.querySelectorAll('.article-section');
    els.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <aside className="contents">
      <p className="eyebrow">In this study</p>
      <nav aria-label="Case study contents">
        {THESIS_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={activeId === s.id ? 'true' : undefined}
          >
            <span>{s.num}</span> {s.label}
          </a>
        ))}
      </nav>
      <p className="contents-note">
        A closer look at how
        <br />
        green assets, incentives,
        <br />
        and execution interact.
      </p>
    </aside>
  );
}
