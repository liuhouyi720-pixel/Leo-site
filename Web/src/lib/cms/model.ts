import 'server-only';
import { createHash } from 'node:crypto';
import type { ArticleItem, GalleryPhoto } from '../types';

export class CmsError extends Error {}

export const maxImageBytes = 1_000_000; // Exclusive, in decimal bytes.

// The Blob SDK obtains short-lived Vercel credentials at request time.
export function hasBlobStore() {
  return Boolean(process.env.BLOB_STORE_ID?.trim() || process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function required(key: string) {
  const value = process.env[key]?.trim();
  if (!value) throw new CmsError('Missing server setting ' + key);
  return value;
}

export function pageId(value: string) {
  const id = value.replaceAll('-', '').toLowerCase();
  if (!/^[a-f0-9]{32}$/.test(id)) throw new CmsError('Invalid Notion ID.');
  return id;
}

export function digest(value: string | Buffer) {
  return createHash('sha256').update(value).digest('hex');
}

export interface Snapshot {
  kind: 'article' | 'gallery';
  slug: string;
  title: string;
  category: string;
  date: string;
  summary: string;
  // Older snapshots require a separate 640px WebP. New ones use one optimized file.
  photos: { hash: string; caption: string; singleFile?: true }[];
  html: string;
}

export type Version = Omit<Snapshot, 'html'> & { revision: string };
export interface Entry {
  live: boolean;
  current: Version;
  previous?: Version;
  generation: string;
}
export type Catalog = Record<string, Entry>;

export function article(v: Version): ArticleItem {
  const cover = v.photos[0];
  return {
    id: v.slug,
    title: v.title,
    summary: v.summary,
    date: v.date,
    imageUrl: cover ? '/media/' + cover.hash : '/cms-cover.svg',
    imageAlt: cover?.caption || v.title,
    imageCaption: cover?.caption,
    markdownFile: '',
    revision: v.revision,
    category: v.category,
  };
}

export function gallery(v: Version): GalleryPhoto[] {
  return v.photos.map(({ hash, caption }) => ({
    src: '/media/' + hash,
    title: v.title,
    alt: caption || v.title,
    caption: [caption, v.summary].filter(Boolean).join(' · '),
  }));
}

export function publicVersions(catalog: Catalog, kind: Snapshot['kind']) {
  return Object.values(catalog)
    .filter((e) => e.live && e.current.kind === kind)
    .map((e) => e.current)
    .sort((a, b) => b.date.localeCompare(a.date));
}
