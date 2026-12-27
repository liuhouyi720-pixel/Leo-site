import { redirect } from 'next/navigation';
import { hasPreviewSettings, owner } from '@/lib/cms/auth';
import { library } from '@/lib/cms/library';
import { draftMedia, listDrafts } from '@/lib/cms/notion';
import { CmsError } from '@/lib/cms/model';
import { Studio } from './Studio';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export default async function MediaManager({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  if (!hasPreviewSettings())
    return (
      <main>
        <h1>Website Studio needs setup</h1>
        <p>
          Open Setup &amp; sources in Notion and finish connecting the private store and owner
          account.
        </p>
      </main>
    );
  if (!(await owner())) redirect('/api/cms/login?id=studio');
  const { id } = await searchParams;
  let props;
  try {
    const [data, drafts] = await Promise.all([library(), listDrafts()]);
    const draft = drafts.find((d) => d.id === id);
    const selection = draft && (await draftMedia(draft.id));
    props = { initial: data, drafts, draft, selection };
  } catch (error) {
    return (
      <main>
        <h1>Studio unavailable</h1>
        <p role="alert">
          {error instanceof CmsError ? error.message : 'Check Notion and private Blob access.'}
        </p>
        <a href="/studio">Try again</a>
      </main>
    );
  }
  return <Studio {...props} />;
}
