import 'server-only';
import { randomUUID } from 'node:crypto';
import { get } from '@vercel/blob';
import { legacyArticles } from '../content';
import { CmsError, type Entry, type Version } from './model';
import { readCatalog, saveCatalog, mediaPath, readSnapshot } from './storage';
import { review, syncStatus } from './notion';

export type Operation = 'publish' | 'unpublish' | 'rollback';

export function transition(action: Operation, old?: Entry, version?: Version): Entry {
  const generation = randomUUID();
  if (action === 'unpublish' && old) return { ...old, live: false, generation };
  if (action === 'rollback' && old?.previous)
    return { current: old.previous, previous: old.current, live: true, generation };
  if (action === 'publish' && version)
    return {
      current: version,
      previous: version.revision === old?.current.revision ? old.previous : old?.current,
      live: true,
      generation,
    };
  throw new CmsError('Action unavailable. Refresh the page.');
}

async function checkFiles(version: Version) {
  await readSnapshot(version.revision);
  for (const photo of version.photos) {
    for (const small of [true, false]) {
      const file = await get(mediaPath(photo.hash, small), { access: 'private' });
      if (!file?.stream) throw new CmsError('Snapshot media missing. Check storage.');
      await file.stream.cancel();
    }
  }
}

export async function publish(
  id: string,
  action: Operation,
  generation: string,
  revision?: string,
) {
  const { entries, etag, busyUntil } = await readCatalog();
  const old = entries[id];
  if ((old?.generation || '') !== generation || (busyUntil && busyUntil > Date.now()))
    throw new CmsError('Publication changed or busy. Refresh before retrying.');

  let version: Version | undefined;
  if (action === 'publish') {
    const draft = await review(id, old?.current);
    version = draft.version;
    if (revision !== version.revision)
      throw new CmsError('Draft changed. Refresh and review before publishing.');
    const conflict = Object.entries(entries).some(
      ([key, entry]) =>
        key !== id && entry.current.kind === version?.kind && entry.current.slug === version.slug,
    );
    if (
      conflict ||
      (version.kind === 'article' &&
        (await legacyArticles()).some((a) => a.id.toLowerCase() === version?.slug))
    )
      throw new CmsError('Slug already reserved. Choose another slug.');
    if (old?.live && old.current.revision === revision) return old;
    await draft.persist();
  }
  const next = transition(action, old, version);
  if (next.live) await checkFiles(next.current);

  // ETag lease serializes writers. Readers still see the prior publication while
  // Notion is being updated. Only the last conditional write activates a version.
  const lease = await saveCatalog(entries, etag, Date.now() + 330_000);
  try {
    await syncStatus(id, next.current, next.live, action === 'publish');
    await saveCatalog({ ...entries, [id]: next }, lease);
  } catch {
    // A timed-out write may actually have committed. Never overwrite a later writer.
    const actual = await readCatalog();
    if (actual.entries[id]?.generation === next.generation) return next;
    if (actual.etag === lease) {
      try {
        await syncStatus(id, next.current, Boolean(old?.live));
      } finally {
        await saveCatalog(entries, lease);
      }
    }
    throw new CmsError('Publication interrupted. Refresh to confirm status.');
  }
  return next;
}
