import type { Metadata } from 'next';
import Link from 'next/link';
import { formatProjectMarkdown, getAgentProjects } from '@/lib/agent';
import { getProjects } from '@/lib/content';
import { AgentSample, ScreenTour } from './Examples';
import styles from './portfolio.module.css';

export const metadata: Metadata = {
  title: "Personal Portfolio 2.0 | Leo's Site",
  description: 'How I rebuilt my portfolio with Next.js, designed a mobile publishing workflow in Notion and made my work accessible to AI agents.',
};

const chapters = [
  ['design', 'Interface'],
  ['publishing', 'Publishing'],
  ['agents', 'Agent access'],
  ['performance', 'Performance'],
  ['reflection', 'Reflection'],
];

const workflow = [
  ['Write', 'Notion', 'I choose an article, short post or album, then add text, photos and captions on my phone.'],
  ['Preview', 'Next.js', 'I sign in with GitHub to check the draft in the same reader visitors will use. Only I can see this preview.'],
  ['Publish', 'Vercel Blob', 'I approve a snapshot. The site saves the previous version and syncs the date, status and page address back to Notion.'],
  ['Read', 'Public site', 'Visitors see the approved version. I can edit the next draft, restore the last version or take the post offline.'],
] as const;

const measurements = [
  ['Homepage', 7189189, 1846337],
  ['Current Focus illustrations', 5549568, 206716],
  ['AI Consciousness article images', 4867439, 631260],
  ['Gallery previews', 24587934, 4002374],
  ['Gallery full images', 24587934, 10731756],
] as const;

function size(bytes: number) {
  return bytes < 1000000 ? Math.round(bytes / 1000) + ' KB' : (bytes / 1000000).toFixed(2) + ' MB';
}

export default async function PortfolioCaseStudy() {
  const projects = await getProjects();
  const project = projects.find(item => item.id === 'portfolio-2')!;
  const data = await getAgentProjects(project.id);

  return (
    <main className={styles.page}>
      <div className={styles.hero}>
        <header>
          <Link className={styles.back} href="/projects">← All projects</Link>
          <p className={styles.label}>Course final project <span>/</span> December 2026</p>
          <h1>Personal<br />Portfolio <em>2.0</em></h1>
          <p className={styles.lead}>{project.oneLiner}</p>
        </header>
        <img src={project.cover!.src} alt={project.cover!.alt} width="1440" height="1120" fetchPriority="high" />
      </div>

      <nav className={styles.index} aria-label="Case study chapters">
        {chapters.map(([id, label], i) => (
          <a key={id} href={'#' + id}>
            <span>0{i + 1}</span> {label} <span aria-hidden="true">↓</span>
          </a>
        ))}
      </nav>

      <section id="design" className={styles.section}>
        <div className={styles.split}>
          <div className={styles.copy}>
            <p className={styles.label}>01 / Interface design</p>
            <h2>From a photograph to a story</h2>
            <p>When I built the first site in the spring, I put a photograph of Fourth of July fireworks on the homepage. I kept that photograph in December. What changed was how visitors could move through the work behind it.</p>
            <p>I moved navigation into a floating dock, let the photograph fill the screen and gave essays translucent panels that reveal a summary. Inside the reader, visitors can switch languages where translations exist and open captioned photographs at full size.</p>
            <h3>Two ways to browse the same collection</h3>
            <p>In Stack, a drag or scroll moves photographs along a diagonal. Grid gives every image a place in a contact sheet. On a phone, I use swipes to move between photographs. Keyboard controls and a reduced-motion layout make the collection easier to explore.</p>
            <p>When I publish an essay, its photographs appear in the Gallery. A visitor who discovers a photo there can follow it back to the story behind it.</p>
            <Link href="/gallery">Explore the Gallery →</Link>
          </div>
          <ScreenTour />
        </div>
        <p className={styles.aside}>I brought the same idea to my projects. In the <Link href="/projects/data-center-site-selection">data center study</Link>, readers can change the weight of electricity prices and watch the state rankings shift. In my <Link href="/projects/green-ma-thesis">acquisition study</Link>, they can compare promised and actual profits by year.</p>
      </section>

      <section id="publishing" className={styles.section}>
        <p className={styles.label}>02 / Architecture and publishing</p>
        <h2>Publishing from my phone</h2>
        <div className={styles.columns}>
          <p>In spring, publishing a photo essay meant preparing images, editing Markdown and JSON, checking file paths, committing to GitHub and waiting for a deployment. I wanted publishing a photo from my phone to feel as easy as posting it on social media.</p>
          <p>I moved the static HTML site to the Next.js App Router, with shared React components and TypeScript. I kept existing links, translations and project files working. For everyday writing, I built a headless CMS with Notion as the editor and my website as the reader.</p>
        </div>
        <ol className={styles.flow} aria-label="Publishing workflow">
          {workflow.map(([action, service, description], i) => (
            <li key={action}>
              <div><span>0{i + 1}</span>{service}</div>
              <h3>{action}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
        <div className={styles.draft}>
          <div>
            <h3>Keeping a draft private</h3>
            <p>I open a private preview from Website Studio in Notion and sign in with GitHub. On my iPhone, I can see exactly how a new photo will look in the Gallery. If I change a caption in Notion, I tap Refresh to check it before I tap Publish.</p>
            <p>The server checks that the draft still matches the version I reviewed. Readers see the last approved snapshot while I work on the next one.</p>
            <h3>Giving photos a stable home</h3>
            <p>Notion image links expire. I use Sharp on the server to correct orientation, strip metadata and create two WebP sizes. Matching images share a storage key. If two posts use the same photo, the Gallery shows it once and links to both. Unpublishing one story keeps the other link intact.</p>
            <p className={styles.aside}>Routine publishing takes no code changes or deployments. I also built an export for published entries and photos, and added storage limits to help keep the project within the free plans.</p>
          </div>
          <figure id="iphone-preview">
            <a href="/projects/portfolio-2/iphone-preview.webp">
              <img
                src="/projects/portfolio-2/iphone-preview.webp"
                alt="Private Gallery draft on my iPhone with Refresh and Publish controls above a single photo in Grid view."
                width="1170"
                height="2532"
                loading="lazy"
              />
              <span>View full size</span>
            </a>
            <figcaption>Reviewing a Gallery draft on my iPhone.</figcaption>
          </figure>
        </div>
      </section>

      <section id="agents" className={styles.section}>
        <div className={styles.split}>
          <div className={styles.copy}>
            <p className={styles.label}>03 / Agent-native web</p>
            <h2>How would an AI agent read my portfolio?</h2>
            <p>Imagine a recruiter asking an assistant to find a project where I used AI and explain my contribution. A person can scan the covers and follow links. An agent can start with my index, look up this project by its ID and follow the source link to check exactly what I built.</p>
            <p>I added a Human / Agent switch to the site header. Agent view shows a copyable Markdown index. Behind it, I built three ways to explore the portfolio programmatically.</p>
            <h3>This page, in two formats</h3>
            <p>Try switching between the Markdown and JSON for this case study. Both come from the same project record that supplies the cover and summary on this page. The links open the actual responses.</p>
          </div>
          <AgentSample markdown={formatProjectMarkdown(project)} json={JSON.stringify(data, null, 2)} />
        </div>
        <dl className={styles.access}>
          <div><dt>Discover</dt><dd>Start with <a href="/llms.txt">llms.txt</a> for an index or <a href="/llms-full.txt">llms-full.txt</a> for the longer portfolio.</dd></div>
          <div><dt>Read</dt><dd>Append <code>.md</code> to a supported page or request <code>Accept: text/markdown</code> to read a <a href="/projects/portfolio-2.md">project in Markdown</a>.</dd></div>
          <div><dt>Query</dt><dd>Use the JSON APIs for my <a href="/api/agent/profile">profile</a>, <a href="/api/agent/projects">projects</a> or <a href="/api/agent/perspectives">writing</a> to retrieve specific fields.</dd></div>
        </dl>
      </section>

      <section id="performance" className={styles.section}>
        <p className={styles.label}>04 / Performance</p>
        <h2>Smaller images, measured in bytes</h2>
        <div className={styles.columns}>
          <p>The original Gallery could request a full photograph even while the viewer was closed. I generated 73 static WebPs, made both layouts load previews and delayed the full image request until someone opens a photograph.</p>
          <p>I set a one-year cache for these assets and tested slow image delivery in Chromium at phone, tablet and desktop widths. All 44 cards kept their dimensions, and the fullscreen viewer stayed in place.</p>
        </div>
        <figure className={styles.chart}>
          <figcaption>Image file sizes before and after optimization</figcaption>
          <table>
            <thead><tr><th scope="col">Image set</th><th scope="col">Before</th><th scope="col">After</th><th scope="col">Saved</th></tr></thead>
            <tbody>
              {measurements.map(([name, before, after]) => {
                const saved = ((1 - after / before) * 100).toFixed(1) + '%';
                return (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{size(before)}</td><td>{size(after)}</td>
                    <td><span className={styles.bar} aria-hidden="true"><span style={{ width: saved }} /></span>{saved}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p>Each row compares a set of files. Current Focus is part of the homepage total. Both Gallery rows cover the same 44 photographs. Actual downloads depend on what a visitor opens.</p>
        </figure>
      </section>

      <section id="reflection" className={styles.section}>
        <p className={styles.label}>05 / Reflection</p>
        <h2>Learning to give better instructions</h2>
        <div className={styles.columns}>
          <div>
            <p>I built this project in the cloud with AI coding agents, GitHub and Vercel. I could describe a change in everyday language, see it in a preview and ask for another iteration. The harder skill was learning to tell when the work was done.</p>
            <p>My early requests sounded like “Make my website faster.” By December, I was writing instructions that defined a goal, protected the parts that already worked and asked for a way to verify the result.</p>
          </div>
          <blockquote>
            <p>Load previews in Stack and Grid. Request a full photo only when I open it. Keep the animations and publishing workflow intact. Show me the file sizes before and after, and let me review the preview before merging.</p>
            <footer>Adapted from my image optimization prompt</footer>
          </blockquote>
        </div>
        <p className={styles.aside}>That last instruction changed how I reviewed the work. The Gallery looked right, but testing the network requests showed that opening a photograph also prefetched the linked project and downloaded its original JPEG. We turned off prefetching for those links and ran the test again. A screenshot alone would have missed it.</p>
        <p className={styles.closing}>I learned the most from a feature I chose to leave out. I had prototyped a separate media manager, then realized I was asking myself to open another app just to publish a photo. I already wrote in Notion. Keeping the work there meant I could finish a post in the same place I started it.</p>
        <Link className={styles.back} href="/projects">← All projects</Link>
      </section>
    </main>
  );
}
