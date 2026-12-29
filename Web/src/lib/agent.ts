import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import {
  getAboutContent,
  getExperienceContent,
  getHomeContent,
  getProjects,
  getSiteConfig,
  getSortedArticles,
} from './content';

export const SITE_ORIGIN = 'https://leo-site-web.vercel.app';

export async function getLlmsMarkdown(): Promise<string> {
  const filePath = path.join(process.cwd(), 'public', 'llms.txt');
  return fs.readFile(filePath, 'utf8');
}

export async function getAgentProfile() {
  const [site, home, about, experience, projects, articles] = await Promise.all([
    getSiteConfig(),
    getHomeContent(),
    getAboutContent(),
    getExperienceContent(),
    getProjects(),
    getSortedArticles(),
  ]);

  return {
    schemaVersion: '1.0',
    source: 'src/content',
    identity: {
      name: 'Houyi (Leo) Liu',
      brandName: site.brandName,
      location: 'Urbana, IL',
      headline: home.hero.description,
      introduction: about.introduction,
    },
    focusAreas: home.currentFocus.cards.map(({ title, description }) => ({
      title,
      description,
    })),
    workStyle: home.howIWork.items,
    education: experience.education,
    experience: experience.work,
    projects: projects.map((project) => ({
      id: project.id,
      title: project.title,
      subtitle: project.subtitle,
      date: project.date,
      dateLabel: project.dateLabel || undefined,
      status: project.status,
      tags: project.tags,
      summary: project.oneLiner,
      url: project.detailUrl
        ? `${SITE_ORIGIN}${project.detailUrl}`
        : `${SITE_ORIGIN}/projects#${encodeURIComponent(project.id)}`,
      demoUrl: project.demoUrl || undefined,
    })),
    articles: articles.map((article) => ({
      id: article.id,
      title: article.title,
      date: article.date,
      summary: article.summary,
      url: `${SITE_ORIGIN}/article/${encodeURIComponent(article.id)}`,
      languages: article.translations ? Object.keys(article.translations) : ['en'],
    })),
    links: {
      website: SITE_ORIGIN,
      agentView: `${SITE_ORIGIN}/?view=agent`,
      llmsTxt: `${SITE_ORIGIN}/llms.txt`,
      profileApi: `${SITE_ORIGIN}/api/agent/profile`,
      resume: `${SITE_ORIGIN}${encodeURI(site.resumePath)}`,
      linkedin: site.linkedinUrl,
      handshake: site.handshakeUrl,
      email: site.contactEmail,
      pages: site.navLinks.map((link) => ({
        label: link.label,
        url: `${SITE_ORIGIN}${link.href}`,
      })),
    },
  };
}

export async function getMarkdownForPath(rawPath: string | null): Promise<string> {
  const pathname = (rawPath || '/').split('?')[0].replace(/\/+$/, '') || '/';

  if (pathname === '/') {
    return getLlmsMarkdown();
  }

  if (pathname === '/who-am-i') {
    const about = await getAboutContent();
    const sections = about.sections.map((s) => `## ${s.title}\n\n${s.content}`).join('\n\n');
    return `# ${about.title}\n\n${about.introduction}\n\n${sections}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\n`;
  }

  if (pathname === '/my-experience') {
    const experience = await getExperienceContent();
    const formatEntries = (entries: typeof experience.work) =>
      entries
        .map((entry) => {
          const span = entry.period.map((p) => p.label).join(' – ');
          const suffix = entry.periodSuffix ? ` ${entry.periodSuffix}` : '';
          const details = entry.bullets?.length
            ? entry.bullets.map((b) => `- ${b}`).join('\n')
            : entry.description || '';
          return `### ${entry.role} — ${entry.organization}\n\n${span}${suffix} · ${entry.location}\n\n${details}`;
        })
        .join('\n\n');

    return `# ${experience.title}\n\n> ${experience.intro}\n\n## Work Experience\n\n${formatEntries(experience.work)}\n\n## Education\n\n${formatEntries(experience.education)}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\n`;
  }

  if (pathname === '/projects') {
    const projects = await getProjects();
    const items = projects
      .map((p) => {
        const link = p.demoUrl || (p.detailUrl ? `${SITE_ORIGIN}${p.detailUrl}` : '');
        const heading = link ? `### [${p.title}](${link})` : `### ${p.title}`;
        const meta = [p.dateLabel || p.date, p.status, p.tags.join(', ')].filter(Boolean).join(' · ');
        return `${heading}\n\n${meta}\n\n${p.oneLiner || p.subtitle}`;
      })
      .join('\n\n');

    return `# Projects\n\n${items}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\n`;
  }

  if (pathname === '/perspectives') {
    const articles = await getSortedArticles();
    const items = articles
      .map((a) => `- [${a.title}](${SITE_ORIGIN}/article/${encodeURIComponent(a.id)}) (${a.date}): ${a.summary}`)
      .join('\n');

    return `# Perspectives\n\n${items}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\n`;
  }

  if (pathname.startsWith('/article/')) {
    const requestedId = decodeURIComponent(pathname.slice('/article/'.length)).trim().toLowerCase();
    const articles = await getSortedArticles();
    const article = articles.find((a) => a.id.toLowerCase() === requestedId);
    if (article) {
      const mdPath = path.join(process.cwd(), 'src', 'content', article.markdownFile.replace(/^\/+/, ''));
      try {
        const raw = await fs.readFile(mdPath, 'utf8');
        const parsed = matter(raw);
        return `# ${article.title}\n\n> ${article.date} · ${article.summary}\n\n${parsed.content.trim()}\n\n---\n\nSource: ${SITE_ORIGIN}/article/${encodeURIComponent(article.id)}\nFull index: ${SITE_ORIGIN}/llms.txt\n`;
      } catch {
        // Fall through to llms.txt if the markdown file cannot be read.
      }
    }
  }

  return getLlmsMarkdown();
}
