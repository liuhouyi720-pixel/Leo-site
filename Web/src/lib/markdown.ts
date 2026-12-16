import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

marked.setOptions({
  gfm: true,
  breaks: false,
});

function normalizeLocalMediaUrls(html: string): string {
  return html.replace(
    /(src|href)="(perspectives\/|projects\/|image\/)/g,
    '$1="/$2'
  );
}

function normalizeMarkdownMediaUrls(markdown: string): string {
  return markdown.replace(
    /\]\((perspectives\/|projects\/|image\/)/g,
    '](/$1'
  );
}

export async function renderMarkdownFile(relativePath: string): Promise<string> {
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
  const prepared = normalizeMarkdownMediaUrls(parsed.content.trim());
  const html = marked.parse(prepared, { async: false }) as string;
  return normalizeLocalMediaUrls(html);
}
