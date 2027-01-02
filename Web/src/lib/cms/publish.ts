import 'server-only';
import { randomUUID } from 'node:crypto';
import { BlobPreconditionFailedError, head } from '@vercel/blob';
import { legacyArticles } from '../content';
import { CmsError, maxImageBytes, type Entry, type Version } from './model';
import { CatalogConflict, NotionSyncError, PublicationTrace } from './diagnostics';
import { readCatalog, readCatalogForWrite, saveCatalog, mediaPath, readSnapshot } from './storage';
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
    for (const small of photo.singleFile ? [false] : [true, false]) {
      // Verify presence without opening and cancelling a full private download.
      const file = await head(mediaPath(photo.hash, small));
      if (!file.size || (photo.singleFile && file.size >= maxImageBytes))
        throw new CmsError('Snapshot photo missing or oversized. Check storage.');
    }
  }
}

export async function publish(
  id: string,
  action: Operation,
  generation: string,
  revision?: string,
  trace = new PublicationTrace(),
) {
  // A retry starts from fresh data and repeats all generation, slug, review
  // and lease checks. Never retry a sync, rollback write or ambiguous failure.
  for (;;) {
    try {
      return await publishOnce(id, action, generation, revision, trace);
    } catch (error) {
      if (!(error instanceof CatalogConflict) || trace.attempt >= 2) throw error;
      trace.log(error, 'retry');
      trace.attempt++;
    }
  }
}

async function publishOnce(
  id: string,
  action: Operation,
  generation: string,
  revision: string | undefined,
  trace: PublicationTrace,
) {
  trace.stage = 'catalog.read';
  const { entries, etag, busyUntil } = await readCatalogForWrite();
  const old = entries[id];
  if ((old?.generation || '') !== generation || (busyUntil && busyUntil > Date.now()))
    throw new CmsError('Publication changed or busy. Refresh before retrying.');

  let version: Version | undefined;
  let reviewedAt: string | undefined;
  if (action === 'publish') {
    trace.stage = 'draft.review';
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
    trace.stage = 'snapshot.save';
    await draft.persist();
  }
  // Repeating an approved revision can repair an interrupted Notion sync
  // without adding a duplicate or rotating its rollback history.
  const next =
    old?.live && old.current.revision === version?.revision
      ? old
      : transition(action, old, version);
  trace.stage = 'snapshot.verify';
  if (next.live) await checkFiles(next.current);
  trace.stage = 'notion.prepare';
  const sync = await preparePublicationSync(id, next.current, next.live, reviewedAt);

  // Activate and acquire the writer lease in one conditional write. A failed
  // or competing activation must never generate a Notion publication date.
  const active = { ...entries, [id]: next };
  const until = Date.now() + 330_000;
  let lease: string;
  trace.stage = 'catalog.activate';
  try {
    lease = await saveCatalog(active, etag, until);
  } catch (error) {
    // Even a precondition failure can follow a lost successful response
    // and an internal SDK retry. Verify ownership before trying another PUT.
    const actual = await readCatalogForWrite().catch((readError) => {
      trace.log(error, 'verify');
      trace.stage = 'catalog.verify';
      throw readError instanceof CatalogConflict
        ? new CmsError('Catalog changed during verification. Refresh to check publication status.')
        : readError;
    });
    if (
      next === old || !actual.etag || actual.busyUntil !== until ||
      actual.entries[id]?.generation !== next.generation
    ) {
      if (error instanceof BlobPreconditionFailedError) throw new CatalogConflict();
      throw error;
    }
    trace.log(error, 'recovered');
    lease = actual.etag;
  }
  trace.stage = 'notion.sync';
  try {
    await sync();
  } catch (error) {
    trace.log(error, 'sync');
    // Restore the prior catalog only if our generation still owns the lease.
    trace.stage = 'catalog.restore';
    await saveCatalog(entries, lease);
    trace.stage = 'notion.sync';
    throw new NotionSyncError();
  }
  trace.stage = 'catalog.unlock';
  try {
    await saveCatalog(active, lease);
  } catch (error) {
    trace.log(error, 'unlock');
    // The publication and Notion update already succeeded. The short lease
    // expires on its own if only the unlock failed.
    if ((await readCatalog()).entries[id]?.generation !== next.generation)
      throw new CmsError('Publication changed. Refresh to confirm status.');
  }
  return next;
}
