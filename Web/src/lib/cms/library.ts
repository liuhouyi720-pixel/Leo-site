import 'server-only';
import { get, put, issueSignedToken } from '@vercel/blob';
import {
  handleUpload,
  handleUploadPresigned,
  type HandleUploadBody,
  type HandleUploadPresignedBody,
} from '@vercel/blob/client';
import sharp from 'sharp';
import {
  cleanJpeg,
  hardLimit,
  mobilePath,
  presets,
  type Library,
  type LibraryItem,
  type Preset,
} from '../photo';
import { CmsError, digest } from './model';
import { capacity, setting, usage } from './storage';

const index = 'cms/library.json';
const maxFile = () => setting('CMS_UPLOAD_BYTES', hardLimit, hardLimit);
type Pending = Pick<LibraryItem, 'hash' | 'size' | 'preset' | 'created'> & { expires: number };
type Records = Record<string, LibraryItem | Pending>;

export function photoId(hash: unknown): string {
  if (typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash))
    throw new CmsError('Invalid photo ID.');
  return hash;
}

async function readLibrary() {
  const file = await get(index, { access: 'private', useCache: false });
  if (!file) return { records: {} as Records, etag: undefined };
  if (!file.stream || !file.blob.etag) throw new CmsError('Cannot read media library.');
  const records: Records = await new Response(file.stream).json();
  return { records, etag: file.blob.etag };
}

async function save(records: Records, etag?: string) {
  const json = JSON.stringify(records);
  if (Buffer.byteLength(json) > 1_000_000) throw new CmsError('Media index full. Review storage.');
  try {
    await put(index, json, {
      access: 'private',
      addRandomSuffix: false,
      contentType: 'application/json',
      allowOverwrite: Boolean(etag),
      ifMatch: etag,
    });
  } catch {
    throw new CmsError('Library changed or unavailable. Retry to check the latest version.');
  }
}

export async function verifiedPhotos() {
  const { records } = await readLibrary();
  return Object.values(records).filter((item): item is LibraryItem => 'width' in item);
}

export async function library(): Promise<Library> {
  const [{ records }, { paths, bytes }] = await Promise.all([readLibrary(), usage()]);
  const items: LibraryItem[] = [];
  const interrupted: string[] = [];
  for (const item of Object.values(records)) {
    if (!paths.has(mobilePath(item.hash))) continue;
    if ('width' in item) items.push(item);
    else interrupted.push(item.hash);
  }
  return {
    items: items.sort((a, b) => b.created - a.created),
    interrupted,
    used: bytes,
    capacity: capacity(),
    maxFile: maxFile(),
    batch: setting('CMS_BATCH_LIMIT', 10, 10),
  };
}

export async function archive(hash: string, archived: boolean) {
  const { records, etag } = await readLibrary();
  const item = records[photoId(hash)];
  if (!item || !('width' in item) || typeof archived !== 'boolean')
    throw new CmsError('Photo unavailable.');
  item.archived = archived;
  await save(records, etag);
}

// Reserve bytes before issuing a short-lived write capability. A CAS conflict
// fails closed. Expired reservations with no corresponding object can be reused.
export async function reserve(hash: string, size: number, preset: Preset) {
  photoId(hash);
  if (preset !== 'blog' && preset !== 'gallery') throw new CmsError('Choose a compression preset.');
  if (!Number.isSafeInteger(size) || size <= 0 || size > maxFile())
    throw new CmsError('Invalid upload size.');
  const presigned = Boolean(process.env.BLOB_WEBHOOK_PUBLIC_KEY);
  if (!presigned && !process.env.BLOB_READ_WRITE_TOKEN)
    throw new CmsError('Check BLOB_WEBHOOK_PUBLIC_KEY on the private store connection.');
  const { records, etag } = await readLibrary();
  const { paths, bytes } = await usage();
  if (paths.has(mobilePath(hash))) return { stored: true };
  let projected = bytes + size;
  const now = Date.now();
  for (const item of Object.values(records)) {
    if ('expires' in item && !paths.has(mobilePath(item.hash))) {
      if (item.expires < now) delete records[item.hash];
      else if (item.hash !== hash) projected += item.size;
      else if (item.size !== size) throw new CmsError('Conflicting upload. Retry later.');
    }
  }
  if (records[hash] && 'width' in records[hash])
    throw new CmsError('Indexed photo missing. Check the store before retrying.');
  if (projected + 512 > capacity()) throw new CmsError('Storage limit reached. Review Blob usage.');
  records[hash] = { hash, size, preset, created: now, expires: now + 180_000 };
  await save(records, etag);
  return { stored: false, presigned };
}

export async function authorizeUpload(
  request: Request,
  body: HandleUploadBody | HandleUploadPresignedBody,
) {
  if (body.type !== 'blob.generate-presigned-url' && body.type !== 'blob.generate-client-token')
    throw new CmsError('Unsupported upload event.');
  const { pathname, multipart } = body.payload;
  const hash = photoId(/^cms\/mobile\/([a-f0-9]{64})\.jpg$/.exec(pathname)?.[1]);
  if (multipart !== false || pathname !== mobilePath(hash))
    throw new CmsError('Invalid upload path.');
  const { records } = await readLibrary();
  const item = records[hash];
  if (!item || !('expires' in item) || item.expires <= Date.now() || item.size > maxFile())
    throw new CmsError('Upload expired. Retry.');
  const constraints = {
    maximumSizeInBytes: item.size,
    validUntil: item.expires,
    allowedContentTypes: ['image/jpeg'],
  };
  const options = { ...constraints, allowOverwrite: false, addRandomSuffix: false };
  if (body.type === 'blob.generate-presigned-url') {
    return handleUploadPresigned({
      request,
      body,
      getSignedToken: async () => ({
        token: await issueSignedToken({ ...constraints, pathname, operations: ['put'] }),
        urlOptions: options,
      }),
    });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new CmsError('Use a presigned upload.');
  return handleUpload({ request, body, onBeforeGenerateToken: async () => options });
}

export async function inspectPhoto(bytes: Buffer, pending: Pending): Promise<LibraryItem> {
  const { hash, size, preset, created } = pending;
  if (bytes.length !== size || size > maxFile() || digest(bytes) !== hash)
    throw new CmsError('Photo integrity check failed.');
  try {
    if (!bytes.equals(cleanJpeg(bytes))) throw Error();
    const edge = presets[preset].edge;
    const image = sharp(bytes, { limitInputPixels: edge ** 2, failOn: 'warning' });
    const { format, width, height } = await image.metadata();
    if (format !== 'jpeg' || Math.max(width, height) > edge) throw Error();
    // Force a full decode to catch broken streams even with a valid header.
    await image.raw().toBuffer();
    return { hash, size, preset, created, width, height };
  } catch {
    throw new CmsError('Invalid JPEG, metadata or dimensions. Export a new copy and retry.');
  }
}

// Explicit owner confirmation works on localhost and protected previews where
// a webhook cannot reach the app. Never trust a URL or dimensions from the client.
export async function confirmUpload(hash: string) {
  const { records, etag } = await readLibrary();
  const item = records[photoId(hash)];
  if (!item) throw new CmsError('Unknown upload.');
  if ('width' in item) return item;
  const file = await get(mobilePath(hash), { access: 'private', useCache: false });
  if (!file?.stream) throw new CmsError('Upload incomplete. Retry the photo.');
  if (
    file.blob.contentType !== 'image/jpeg' ||
    file.blob.size !== item.size ||
    item.size > maxFile()
  ) {
    await file.stream.cancel();
    throw new CmsError('Unexpected file type or size.');
  }
  const photo = await inspectPhoto(
    Buffer.from(await new Response(file.stream).arrayBuffer()),
    item,
  );
  records[hash] = photo;
  await save(records, etag);
  return photo;
}
