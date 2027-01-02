import { redirect, notFound } from 'next/navigation';
import { ArticleView } from '@/components/ArticleView';
import { GalleryViewer } from '@/components/GalleryViewer';
import { PublishControls } from '@/components/PublishControls';
import { hasPreviewSettings, owner } from '@/lib/cms/auth';
import { article, CmsError, gallery, pageId } from '@/lib/cms/model';
import { review } from '@/lib/cms/notion';
import { readCatalog } from '@/lib/cms/storage';
import '@/styles/gallery.css';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 300;
export const metadata = {
  title: 'Private preview',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
};

export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const raw = (await params).id;
  if (!/^[0-9a-f]{32}$/i.test(raw.replaceAll('-', ''))) notFound();
  const id = pageId(raw);
  if (!hasPreviewSettings())
    return (
      <main>
        <header className="page-intro">
          <h1>Website Studio needs setup</h1>
          <p>This website isn’t connected to Notion yet.</p>
        </header>
        <p>In Notion, open <strong>Website Studio → Setup &amp; sources</strong>.</p>
        <p>Finish the one-time connection, then tap <strong>Preview</strong> again.</p>
      </main>
    );
  if (!(await owner())) redirect('/api/cms/login?id=' + id);
  let entry, draft, error;
  try {
    entry = (await readCatalog()).entries[id];
    draft = await review(id, entry?.current);
  } catch (err) {
    error =
      err instanceof CmsError
        ? err.message
        : 'Preview unavailable. Check Notion access, image formats and private Blob storage.';
  }
  const version = draft?.version || entry?.current;
  return (
    <>
      <PublishControls
        id={id}
        revision={draft?.version.revision}
        initial={{
          live: !!entry?.live,
          generation: entry?.generation || '',
          rollback: !!entry?.previous,
        }}
        url={version?.kind === 'article' ? '/article/' + version.slug : '/gallery'}
      />
      {draft ? (
        draft.version.kind === 'article' ? (
          <ArticleView preview={{ article: article(draft.version), html: draft.html }} />
        ) : (
          <main className="gallery-page">
            <GalleryViewer photos={gallery(draft.version)} />
          </main>
        )
      ) : (
        <main>
          <p role="alert">{error}</p>
        </main>
      )}
    </>
  );
}
