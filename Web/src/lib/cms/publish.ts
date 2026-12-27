import 'server-only';
import { randomUUID } from 'node:crypto';
import { get } from '@vercel/blob';
import { legacyArticles } from '../content';
import { CmsError, type Entry, type Version } from './model';
import { readCatalog, saveCatalog, mediaPath, readSnapshot } from './storage';
import { preparePublicationSync, review } from './notion';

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
    for (const small of photo.hash.endsWith('.jpg') ? [false] : [true, false]) {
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
  let reviewedAt: string | undefined;
  if (action === 'publish') {
    const draft = await review(id, old?.current);
    version = draft.version;
    reviewedAt = draft.editedAt;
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
    await draft.persist();
  }
  // Repeating an approved revision can repair an interrupted Notion sync
  // without adding a duplicate or rotating its rollback history.
  const next =
    old?.live && old.current.revision === version?.revision
      ? old
      : transition(action, old, version);
  if (next.live) await checkFiles(next.current);
  const sync = await preparePublicationSync(id, next.current, next.live, reviewedAt);

  // Activate and acquire the writer lease in one conditional write. A failed
  // or competing activation must never generate a Notion publication date.
  const active = { ...entries, [id]: next };
  const until = Date.now() + 330_000;
  let lease: string;
  try {
    lease = await saveCatalog(active, etag, until);
  } catch {
    // A timeout may follow a successful write. Only adopt our own new generation.
    const actual = await readCatalog();
    if (
      next === old || !actual.etag || actual.busyUntil !== until ||
      actual.entries[id]?.generation !== next.generation
    )
      throw new CmsError('Publication interrupted. Refresh to confirm status.');
    lease = actual.etag;
  }
  try {
    await sync();
  } catch {
    // Restore the prior catalog only if our generation still owns the lease.
    await saveCatalog(entries, lease);
    throw new CmsError('Could not confirm Notion sync. Previous site state restored. Refresh and retry.');
  }
  try {
    await saveCatalog(active, lease);
  } catch {
    // The publication and Notion update already succeeded. The short lease
    // expires on its own if only the unlock failed.
    if ((await readCatalog()).entries[id]?.generation !== next.generation)
      throw new CmsError('Publication changed. Refresh to confirm status.');
  }
  return next;
}
