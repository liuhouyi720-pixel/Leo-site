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
import type { ArticleItem, ExperienceEntry, ProjectItem } from './types';

export const SITE_ORIGIN = 'https://leo-site-web.vercel.app';

function normalizeId(value?: string | null): string {
  return String(value || '')
    .trim()
    .toLowerCase();
}

function toAbsoluteUrl(urlPath: string): string {
  if (!urlPath) return SITE_ORIGIN;
  if (/^(https?:|mailto:)/i.test(urlPath)) return urlPath;
  const normalized = urlPath.startsWith('/') ? urlPath : `/${urlPath.replace(/^\.\//, '')}`;
  return `${SITE_ORIGIN}${encodeURI(normalized)}`;
}

function absolutizeMarkdownUrls(markdown: string): string {
  return markdown.replace(
    /\]\((perspectives\/|projects\/|image\/)/g,
    `](${SITE_ORIGIN}/$1`
  );
}

function stripDuplicateLeadingTitle(markdown: string, title: string): string {
  const lines = markdown.trim().split('\n');
  if (lines.length === 0) return '';
  const first = lines[0].trim();
  if (first.startsWith('# ')) {
    const headingText = first.slice(2).trim().toLowerCase();
    if (headingText === title.trim().toLowerCase()) {
      return lines.slice(1).join('\n').trim();
    }
  }
  return markdown.trim();
}

function resolveArticleTranslation(article: ArticleItem, requestedLanguage?: string | null) {
  const translations = article.translations;
  if (!translations || typeof translations !== 'object') {
    return {
      language: 'en',
      label: 'English',
      title: article.title,
      summary: article.summary,
      markdownFile: article.markdownFile,
      availableLanguages: [{ code: 'en', label: 'English' }],
    };
  }

  const keys = Object.keys(translations);
  const fallbackLanguage =
    article.defaultLanguage && translations[article.defaultLanguage]
      ? article.defaultLanguage
      : keys[0];
  const req = normalizeId(requestedLanguage);
  const language = translations[req] ? req : fallbackLanguage;

  return {
    language,
    ...translations[language],
    availableLanguages: keys.map((code) => ({
      code,
      label: translations[code].label || code,
    })),
  };
}

async function readArticleMarkdownBody(relativePath: string, title: string): Promise<string> {
  const cleanRel = relativePath.replace(/^\/+/, '');
  const primaryPath = path.join(process.cwd(), 'src', 'content', cleanRel);

  let raw: string;
  try {
    raw = await fs.readFile(primaryPath, 'utf8');
  } catch {
    const dir = path.dirname(primaryPath);
    const lowerBase = path.basename(primaryPath).toLowerCase();
    raw = await fs.readFile(path.join(dir, lowerBase), 'utf8');
  }

  const parsed = matter(raw);
  const withoutDupHeading = stripDuplicateLeadingTitle(parsed.content, title);
  return absolutizeMarkdownUrls(withoutDupHeading);
}

function extractTakeaway(body: string): string | null {
  const lines = body.split('\n');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith('> ')) {
      const quote = line.slice(2).trim();
      if (quote.length >= 24) return quote;
    }
  }
  return null;
}

function formatExperienceEntries(entries: ExperienceEntry[], headingLevel = '###'): string {
  return entries
    .map((entry) => {
      const span = entry.period.map((p) => p.label).join(' – ');
      const suffix = entry.periodSuffix ? ` ${entry.periodSuffix}` : '';
      const details = entry.bullets?.length
        ? entry.bullets.map((b) => `- ${b}`).join('\n')
        : entry.description || '';
      return `${headingLevel} ${entry.role} — ${entry.organization}\n\n${span}${suffix} · ${entry.location}\n\n${details}`;
    })
    .join('\n\n');
}

export function formatProjectMarkdown(project: ProjectItem, topLevel = '#'): string {
  const section = `${topLevel}#`;
  const lines: string[] = [`${topLevel} ${project.title}`];

  if (project.subtitle) {
    lines.push('', `> ${project.subtitle}`);
  }

  const meta: string[] = [];
  if (project.dateLabel || project.date) {
    meta.push(`- **Date / Context:** ${project.dateLabel || project.date}`);
  }
  if (project.status) {
    meta.push(`- **Status:** ${project.status}`);
  }
  if (project.featuredCluster) {
    meta.push(`- **Group:** ${project.featuredCluster}`);
  }
  if (meta.length) {
    lines.push('', meta.join('\n'));
  }

  if (project.oneLiner) {
    lines.push('', project.oneLiner);
  }

  if (project.problem) {
    lines.push('', `${section} Problem`, '', project.problem);
  }

  if (project.approach || project.methods.length) {
    lines.push('', `${section} Approach / Architecture`);
    if (project.approach) {
      lines.push('', project.approach);
    }
    if (project.methods.length) {
      lines.push('', project.methods.map((m) => `- **${m.name}**: ${m.explain}`).join('\n'));
    }
  }

  if (project.results || project.metrics.length || project.meaning) {
    lines.push('', `${section} Key Outcomes / Metrics`);
    if (project.results) {
      lines.push('', project.results);
    }
    if (project.metrics.length) {
      lines.push(
        '',
        project.metrics.map((m) => `- **${m.label}**: ${m.value} — ${m.note}`).join('\n')
      );
    }
    if (project.meaning) {
      lines.push('', `**Takeaway:** ${project.meaning}`);
    }
  }

  if (project.tags.length) {
    lines.push('', `${section} Tech Stack & Tags`, '', project.tags.map((t) => `\`${t}\``).join(', '));
  }

  const links: string[] = [];
  if (project.demoUrl) {
    links.push(`- Live Demo: ${project.demoUrl}`);
  }
  if (project.detailUrl) {
    links.push(`- Case Study Page: ${toAbsoluteUrl(project.detailUrl)}`);
  } else {
    links.push(`- Project Page: ${SITE_ORIGIN}/projects#${encodeURIComponent(project.id)}`);
  }
  links.push(`- Markdown Mirror: ${SITE_ORIGIN}/projects/${encodeURIComponent(project.id)}.md`);
  for (const dl of project.downloads) {
    if (dl.path && dl.path !== '#') {
      links.push(`- ${dl.label}: ${toAbsoluteUrl(dl.path)}`);
    }
  }
  lines.push('', `${section} Links`, '', links.join('\n'));

  return lines.join('\n');
}

export async function formatArticleMarkdown(
  article: ArticleItem,
  requestedLanguage?: string | null
): Promise<string> {
  const tr = resolveArticleTranslation(article, requestedLanguage);
  const body = await readArticleMarkdownBody(tr.markdownFile, tr.title);
  const langList = tr.availableLanguages.map((l) => `${l.label} (${l.code})`).join(', ');
  const isNonDefault =
    article.defaultLanguage && tr.language !== article.defaultLanguage;
  const langQuery = isNonDefault ? `?lang=${encodeURIComponent(tr.language)}` : '';

  const lines: string[] = [
    `# ${tr.title}`,
    '',
    `- **Date:** ${article.date}`,
    `- **Languages:** ${langList}`,
  ];
  if (tr.availableLanguages.length > 1) {
    lines.push(`- **Edition:** ${tr.label} (${tr.language})`);
  }
  lines.push(
    '',
    `> **Thesis / Summary:** ${tr.summary}`,
    '',
    body,
    '',
    '---',
    '',
    `- Web View: ${SITE_ORIGIN}/article/${encodeURIComponent(article.id)}${langQuery}`,
    `- Markdown Mirror: ${SITE_ORIGIN}/article/${encodeURIComponent(article.id)}.md${langQuery}`,
    `- Concise Index: ${SITE_ORIGIN}/llms.txt`,
    `- Full Dossier: ${SITE_ORIGIN}/llms-full.txt`
  );

  return lines.join('\n');
}

export async function getLlmsMarkdown(): Promise<string> {
  const filePath = path.join(process.cwd(), 'public', 'llms.txt');
  return fs.readFile(filePath, 'utf8');
}

export async function getLlmsFullMarkdown(): Promise<string> {
  const [site, home, about, experience, projects, articles] = await Promise.all([
    getSiteConfig(),
    getHomeContent(),
    getAboutContent(),
    getExperienceContent(),
    getProjects(),
    getSortedArticles(),
  ]);

  const aboutSections = about.sections.map((s) => `### ${s.title}\n\n${s.content}`).join('\n\n');
  const focusLines = home.currentFocus.cards
    .map((c) => `- **${c.title}**: ${c.description}`)
    .join('\n');
  const workStyleLines = home.howIWork.items
    .map((item) => `- **${item.title}**: ${item.description}`)
    .join('\n');

  const projectSections = projects.map((p) => formatProjectMarkdown(p, '###')).join('\n\n---\n\n');

  const articleSections = await Promise.all(
    articles.map(async (article) => {
      const tr = resolveArticleTranslation(article);
      let takeaway: string | null = null;
      try {
        const body = await readArticleMarkdownBody(tr.markdownFile, tr.title);
        takeaway = extractTakeaway(body);
      } catch {
        takeaway = null;
      }
      const langCodes = tr.availableLanguages.map((l) => l.code).join(', ');
      const lines = [
        `### [${article.title}](${SITE_ORIGIN}/article/${encodeURIComponent(article.id)})`,
        '',
        `- **Date:** ${article.date} · **Languages:** ${langCodes}`,
        `- **Markdown Mirror:** ${SITE_ORIGIN}/article/${encodeURIComponent(article.id)}.md`,
        '',
        `**Abstract:** ${article.summary}`,
      ];
      if (takeaway && takeaway.toLowerCase() !== article.summary.toLowerCase()) {
        lines.push('', `> ${takeaway}`);
      }
      return lines.join('\n');
    })
  );

  return [
    '# Houyi (Leo) Liu — Full Context Dossier (llms-full.txt)',
    '',
    `> ${home.hero.description}`,
    '',
    `- **Concise Index:** ${SITE_ORIGIN}/llms.txt`,
    `- **Agent View:** ${SITE_ORIGIN}/?view=agent`,
    `- **Profile JSON:** ${SITE_ORIGIN}/api/agent/profile`,
    `- **Projects JSON:** ${SITE_ORIGIN}/api/agent/projects`,
    `- **Perspectives JSON:** ${SITE_ORIGIN}/api/agent/perspectives`,
    '',
    '## Profile',
    '',
    about.introduction,
    '',
    aboutSections,
    '',
    '### Current Focus',
    '',
    focusLines,
    '',
    '### How I Work',
    '',
    workStyleLines,
    '',
    '## Experience & Education',
    '',
    `> ${experience.intro}`,
    '',
    formatExperienceEntries(experience.work, '###'),
    '',
    formatExperienceEntries(experience.education, '###'),
    '',
    '## Projects & Outcomes',
    '',
    projectSections,
    '',
    '## Perspectives & Essays',
    '',
    'Each essay below includes its abstract and a direct link to the full Markdown mirror.',
    '',
    articleSections.join('\n\n'),
    '',
    '## Contact & Links',
    '',
    `- Email: ${site.contactEmail}`,
    `- LinkedIn: ${site.linkedinUrl}`,
    `- Handshake: ${site.handshakeUrl}`,
    `- Resume (PDF): ${toAbsoluteUrl(site.resumePath)}`,
    `- Website: ${SITE_ORIGIN}`,
    '',
  ].join('\n');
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
    schemaVersion: '1.1',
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
        ? toAbsoluteUrl(project.detailUrl)
        : `${SITE_ORIGIN}/projects#${encodeURIComponent(project.id)}`,
      markdownUrl: `${SITE_ORIGIN}/projects/${encodeURIComponent(project.id)}.md`,
      demoUrl: project.demoUrl || undefined,
    })),
    articles: articles.map((article) => ({
      id: article.id,
      title: article.title,
      date: article.date,
      summary: article.summary,
      url: `${SITE_ORIGIN}/article/${encodeURIComponent(article.id)}`,
      markdownUrl: `${SITE_ORIGIN}/article/${encodeURIComponent(article.id)}.md`,
      languages: article.translations ? Object.keys(article.translations) : ['en'],
    })),
    links: {
      website: SITE_ORIGIN,
      agentView: `${SITE_ORIGIN}/?view=agent`,
      llmsTxt: `${SITE_ORIGIN}/llms.txt`,
      llmsFullTxt: `${SITE_ORIGIN}/llms-full.txt`,
      profileApi: `${SITE_ORIGIN}/api/agent/profile`,
      projectsApi: `${SITE_ORIGIN}/api/agent/projects`,
      perspectivesApi: `${SITE_ORIGIN}/api/agent/perspectives`,
      resume: toAbsoluteUrl(site.resumePath),
      linkedin: site.linkedinUrl,
      handshake: site.handshakeUrl,
      email: site.contactEmail,
      pages: site.navLinks.map((link) => ({
        label: link.label,
        url: toAbsoluteUrl(link.href),
      })),
    },
  };
}

export async function getAgentProjects(slug?: string | null) {
  const projects = await getProjects();
  const mapProject = (project: ProjectItem) => ({
    id: project.id,
    slug: project.id,
    title: project.title,
    subtitle: project.subtitle,
    date: project.date,
    dateLabel: project.dateLabel || undefined,
    status: project.status,
    featured: project.featured,
    featuredCluster: project.featuredCluster || undefined,
    tags: project.tags,
    summary: project.oneLiner,
    problem: project.problem || undefined,
    approach: project.approach || undefined,
    results: project.results || undefined,
    meaning: project.meaning || undefined,
    metrics: project.metrics.length ? project.metrics : undefined,
    methods: project.methods.length ? project.methods : undefined,
    downloads: project.downloads.map((dl) => ({
      label: dl.label,
      url: toAbsoluteUrl(dl.path),
    })),
    urls: {
      page: project.detailUrl
        ? toAbsoluteUrl(project.detailUrl)
        : `${SITE_ORIGIN}/projects#${encodeURIComponent(project.id)}`,
      markdown: `${SITE_ORIGIN}/projects/${encodeURIComponent(project.id)}.md`,
      demo: project.demoUrl || undefined,
    },
  });

  if (slug) {
    const target = normalizeId(decodeURIComponent(slug));
    const found = projects.find((p) => normalizeId(p.id) === target);
    return found ? mapProject(found) : null;
  }

  return projects.map(mapProject);
}

export async function getAgentPerspectives(slug?: string | null, lang?: string | null) {
  const articles = await getSortedArticles();

  const mapSummary = (article: ArticleItem) => {
    const tr = resolveArticleTranslation(article, lang);
    const encodedId = encodeURIComponent(article.id);
    return {
      id: article.id,
      slug: article.id,
      title: article.title,
      date: article.date,
      summary: article.summary,
      defaultLanguage: article.defaultLanguage || 'en',
      languages: tr.availableLanguages.map((l) => l.code),
      urls: {
        page: `${SITE_ORIGIN}/article/${encodedId}`,
        markdown: `${SITE_ORIGIN}/article/${encodedId}.md`,
        ...(tr.availableLanguages.length > 1
          ? {
              translations: Object.fromEntries(
                tr.availableLanguages.map((l) => [
                  l.code,
                  `${SITE_ORIGIN}/article/${encodedId}.md?lang=${encodeURIComponent(l.code)}`,
                ])
              ),
            }
          : {}),
      },
    };
  };

  if (slug) {
    const target = normalizeId(decodeURIComponent(slug));
    const found = articles.find((a) => normalizeId(a.id) === target);
    if (!found) return null;
    const tr = resolveArticleTranslation(found, lang);
    const content = await readArticleMarkdownBody(tr.markdownFile, tr.title);
    const takeaway = extractTakeaway(content);
    return {
      ...mapSummary(found),
      language: tr.language,
      languageLabel: tr.label,
      localizedTitle: tr.title,
      localizedSummary: tr.summary,
      takeaway: takeaway || undefined,
      content,
    };
  }

  return articles.map(mapSummary);
}

export async function getMarkdownResponseForPath(
  rawPath: string | null,
  lang?: string | null
): Promise<{ markdown: string; status: number }> {
  const cleaned = (rawPath || '/').split('?')[0];
  const isMdRequest = cleaned.endsWith('.md');
  const withoutMd = isMdRequest ? cleaned.slice(0, -3) : cleaned;
  const pathname = withoutMd.replace(/\/+$/, '') || '/';

  if (pathname === '/') {
    return { markdown: await getLlmsMarkdown(), status: 200 };
  }

  if (pathname === '/llms-full.txt') {
    return { markdown: await getLlmsFullMarkdown(), status: 200 };
  }

  if (pathname === '/who-am-i') {
    const about = await getAboutContent();
    const sections = about.sections.map((s) => `## ${s.title}\n\n${s.content}`).join('\n\n');
    return {
      markdown: `# ${about.title}\n\n${about.introduction}\n\n${sections}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\nFull dossier: ${SITE_ORIGIN}/llms-full.txt\n`,
      status: 200,
    };
  }

  if (pathname === '/my-experience') {
    const experience = await getExperienceContent();
    return {
      markdown: `# ${experience.title}\n\n> ${experience.intro}\n\n## Work Experience\n\n${formatExperienceEntries(experience.work)}\n\n## Education\n\n${formatExperienceEntries(experience.education)}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\nFull dossier: ${SITE_ORIGIN}/llms-full.txt\n`,
      status: 200,
    };
  }

  if (pathname === '/projects') {
    const projects = await getProjects();
    const items = projects.map((p) => formatProjectMarkdown(p, '##')).join('\n\n---\n\n');
    return {
      markdown: `# Projects\n\n${items}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\nFull dossier: ${SITE_ORIGIN}/llms-full.txt\n`,
      status: 200,
    };
  }

  if (pathname.startsWith('/projects/')) {
    const requestedSlug = decodeURIComponent(pathname.slice('/projects/'.length));
    const projects = await getProjects();
    const project = projects.find((p) => normalizeId(p.id) === normalizeId(requestedSlug));
    if (project) {
      return {
        markdown: `${formatProjectMarkdown(project, '#')}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\nFull dossier: ${SITE_ORIGIN}/llms-full.txt\n`,
        status: 200,
      };
    }
    return {
      markdown: `# Project Not Found\n\nNo project found for slug \`${requestedSlug}\`.\n\nSee all projects: ${SITE_ORIGIN}/projects.md (or ${SITE_ORIGIN}/api/agent/projects)\n`,
      status: 404,
    };
  }

  if (pathname === '/perspectives') {
    const articles = await getSortedArticles();
    const items = articles
      .map(
        (a) =>
          `- [${a.title}](${SITE_ORIGIN}/article/${encodeURIComponent(a.id)}) (${a.date}) — [Markdown](${SITE_ORIGIN}/article/${encodeURIComponent(a.id)}.md): ${a.summary}`
      )
      .join('\n');
    return {
      markdown: `# Perspectives\n\n${items}\n\n---\n\nFull index: ${SITE_ORIGIN}/llms.txt\nFull dossier: ${SITE_ORIGIN}/llms-full.txt\n`,
      status: 200,
    };
  }

  if (pathname.startsWith('/article/')) {
    const requestedId = decodeURIComponent(pathname.slice('/article/'.length));
    const articles = await getSortedArticles();
    const article = articles.find((a) => normalizeId(a.id) === normalizeId(requestedId));
    if (article) {
      try {
        return {
          markdown: await formatArticleMarkdown(article, lang),
          status: 200,
        };
      } catch {
        // Fall through to 404 message if the underlying file is missing.
      }
    }
    return {
      markdown: `# Article Not Found\n\nNo article found for slug \`${requestedId}\`.\n\nSee all essays: ${SITE_ORIGIN}/perspectives.md (or ${SITE_ORIGIN}/api/agent/perspectives)\n`,
      status: 404,
    };
  }

  return { markdown: await getLlmsMarkdown(), status: 200 };
}

export async function getMarkdownForPath(rawPath: string | null): Promise<string> {
  const { markdown } = await getMarkdownResponseForPath(rawPath);
  return markdown;
}
