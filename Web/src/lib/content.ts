import { article, publicVersions } from './cms/model';
import { publicCatalog } from './cms/storage';
import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  AboutContent,
  ArticleItem,
  ExperienceContent,
  GalleryPhoto,
  GallerySource,
  HomeContent,
  ProjectItem,
  SiteConfig,
} from './types';

const CONTENT_DIR = path.join(process.cwd(), 'src', 'content');

async function readJson<T>(relativePath: string): Promise<T> {
  const fullPath = path.join(CONTENT_DIR, relativePath);
  const raw = await fs.readFile(fullPath, 'utf8');
  return JSON.parse(raw) as T;
}

export function normalizeAssetUrl(src: string): string {
  if (!src) return '';
  if (/^(https?:|mailto:|data:|\/)/i.test(src)) return src;
  return `/${src.replace(/^\.\//, '')}`;
}

export function normalizeInternalHref(href: string): string {
  if (!href) return '/';
  if (/^(https?:|mailto:|#)/i.test(href)) return href;

  const [pathAndQuery, hash] = href.split('#');
  const [rawPath, query] = pathAndQuery.split('?');
  const hashSuffix = hash ? `#${hash}` : '';

  const clean = rawPath.replace(/^\/+/, '');
  if (clean === '' || clean === 'index.html') {
    return `/${hashSuffix}`;
  }
  if (clean === 'article.html') {
    const params = new URLSearchParams(query || '');
    const id = params.get('id');
    const lang = params.get('lang');
    if (id) {
      return `/article/${encodeURIComponent(id)}${lang ? `?lang=${encodeURIComponent(lang)}` : ''}${hashSuffix}`;
    }
    return `/article${query ? `?${query}` : ''}${hashSuffix}`;
  }
  if (clean.endsWith('.html')) {
    const route = clean.slice(0, -5).replace(/\/index$/, '');
    return `/${route}${query ? `?${query}` : ''}${hashSuffix}`;
  }
  if (clean.endsWith('/')) {
    return `/${clean.slice(0, -1)}${query ? `?${query}` : ''}${hashSuffix}`;
  }
  return `/${clean}${query ? `?${query}` : ''}${hashSuffix}`;
}

function humanizeFileName(filePath: string): string {
  const name = (filePath || '')
    .split('/')
    .pop()
    ?.replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!name) return 'Untitled Photo';
  return name.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export async function getSiteConfig(): Promise<SiteConfig> {
  return readJson<SiteConfig>('site.json');
}

export async function getHomeContent(): Promise<HomeContent> {
  return readJson<HomeContent>('home.json');
}

export async function getAboutContent(): Promise<AboutContent> {
  return readJson<AboutContent>('about.json');
}

export async function getExperienceContent(): Promise<ExperienceContent> {
  return readJson<ExperienceContent>('experience.json');
}

export async function getProjects(): Promise<ProjectItem[]> {
  const rawList = await readJson<Array<Partial<ProjectItem>>>('projects.json');
  return rawList.map((raw) => ({
    id: raw.id || 'untitled-project',
      listingImage: raw.listingImage && normalizeAssetUrl(raw.listingImage),
    title: raw.title || 'Untitled Project',
    subtitle: raw.subtitle || '',
    date: raw.date || '',
    dateLabel: raw.dateLabel || '',
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    status: raw.status || 'In Progress',
    featuredCluster: raw.featuredCluster ?? null,
    featured: raw.featured === true,
    demoUrl: raw.demoUrl || '',
    detailUrl: raw.detailUrl ? normalizeInternalHref(raw.detailUrl) : '',
    detailLabel: raw.detailLabel || 'Read case study',
    video: raw.video && {
      src: normalizeAssetUrl(raw.video.src),
      poster: normalizeAssetUrl(raw.video.poster),
      caption: raw.video.caption,
    },
    cover: raw.cover
      ? {
          src: normalizeAssetUrl(raw.cover.src),
          alt: raw.cover.alt || '',
          caption: raw.cover.caption || '',
          href: raw.cover.href && normalizeAssetUrl(raw.cover.href),
        }
      : null,
    oneLiner: raw.oneLiner || '',
    problem: raw.problem || '',
    approach: raw.approach || '',
    results: raw.results || '',
    meaning: raw.meaning || '',
    metrics: Array.isArray(raw.metrics) ? raw.metrics : [],
    methods: Array.isArray(raw.methods) ? raw.methods : [],
    glossary: Array.isArray(raw.glossary) ? raw.glossary : [],
    figures: Array.isArray(raw.figures)
      ? raw.figures.map((fig) => ({
          src: normalizeAssetUrl(fig.src || 'image/IMG_2191.jpg'),
          caption: fig.caption || '',
          source: fig.source || '',
        }))
      : [],
    downloads: Array.isArray(raw.downloads)
      ? raw.downloads.map((dl) => ({
          label: dl.label || 'Open File',
          path: normalizeAssetUrl(dl.path || '#'),
        }))
      : [],
  }));
}

export async function getArticles(): Promise<ArticleItem[]> {
  const published = publicVersions(await publicCatalog(), 'article').map(article);
  return [...published, ...await legacyArticles()];
}

export async function legacyArticles(): Promise<ArticleItem[]> {
  const rawList = await readJson<ArticleItem[]>('perspectives/articles.json');
  return rawList.map((article) => ({
    ...article,
    imageUrl: normalizeAssetUrl(article.imageUrl),
    galleryImages: Array.isArray(article.galleryImages)
      ? article.galleryImages.map((img) => ({
          src: normalizeAssetUrl(img.src),
          alt: img.alt || article.title,
        }))
      : undefined,
  }));
}

export async function getSortedArticles(): Promise<ArticleItem[]> {
  const articles = await getArticles();
  return [...articles].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

type GalleryEntry = GalleryPhoto & { source?: GallerySource; enabled?: boolean };

export async function legacyGallery() {
  const entries = await readJson<GalleryEntry[]>('gallery.json');
  const photos: GalleryPhoto[] = [];
  const hidden = new Set<string>();
  for (const { source, enabled, ...item } of entries) {
    if (!item.src) continue;
    const src = normalizeAssetUrl(item.src);
    if (enabled === false) {
      hidden.add(src);
      continue;
    }
    photos.push({
      ...item,
      src,
      title: item.title?.trim() || humanizeFileName(src),
      sources: source ? [{ ...source, href: normalizeInternalHref(source.href) }] : [],
    });
  }
  return { photos, hidden };
}
