import 'server-only';
import { randomUUID } from 'node:crypto';
import {
  BlobAccessError,
  BlobClientTokenExpiredError,
  BlobError,
  BlobPreconditionFailedError,
  BlobRequestAbortedError,
  BlobServiceNotAvailable,
  BlobServiceRateLimited,
  BlobStoreNotFoundError,
  BlobStoreSuspendedError,
} from '@vercel/blob';
import { isNotionClientError } from '@notionhq/client';
import { CmsError } from './model';

const conflictMessage = 'Publication interrupted. The catalog version changed. Refresh and review again.';

export class CatalogConflict extends CmsError {
  constructor() {
    super(conflictMessage);
  }
}

export class NotionSyncError extends CmsError {
  constructor() {
    super('Could not confirm Notion sync. Previous site state restored. Refresh and retry.');
  }
}

function networkCode(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined;
  const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : undefined;
  return typeof code === 'string' && /^(E|UND_ERR_)[A-Z_]{2,32}$/.test(code) ? code : undefined;
}

// Only return fixed messages or our own CMS validation messages. SDK errors
// can carry signed URLs, request bodies and credentials.
function describeFailure(error: unknown) {
  if (error instanceof CatalogConflict || error instanceof BlobPreconditionFailedError)
    return { code: 'CATALOG_CONFLICT', status: 409, message: conflictMessage };
  if (
    error instanceof BlobAccessError ||
    error instanceof BlobClientTokenExpiredError ||
    (error instanceof BlobError &&
      /^Vercel Blob: (OIDC is enabled for this project|Failed to fetch blob: 40[13]\b)/.test(error.message))
  )
    return { code: 'BLOB_ACCESS', status: 502, message: 'Vercel Blob denied access. Check the store connection and permissions.' };
  if (error instanceof BlobStoreNotFoundError || error instanceof BlobStoreSuspendedError)
    return { code: 'BLOB_STORE', status: 503, message: 'The connected Blob store is unavailable.' };
  if (error instanceof BlobServiceRateLimited)
    return { code: 'BLOB_RATE_LIMIT', status: 503, message: 'Blob request limit reached. Try again later.' };
  if (error instanceof BlobServiceNotAvailable)
    return { code: 'BLOB_UNAVAILABLE', status: 503, message: 'Blob storage is temporarily unavailable.' };
  if (error instanceof BlobRequestAbortedError ||
      (error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name)))
    return { code: 'TIMEOUT', status: 504, message: 'Request interrupted. Refresh to check publication status.' };
  if (error instanceof BlobError)
    return { code: 'BLOB_ERROR', status: 502, message: 'Blob storage failed. Refresh to check publication status.' };
  if (error instanceof NotionSyncError)
    return { code: 'NOTION_SYNC', status: 502, message: error.message };
  if (isNotionClientError(error))
    return { code: 'NOTION_ERROR', status: 502, message: 'Notion request failed. Refresh and check the integration.' };
  if (error instanceof CmsError)
    return { code: 'CMS_CHECK', status: 409, message: error.message };
  if (networkCode(error))
    return { code: 'NETWORK_ERROR', status: 502, message: 'Connection failed. Refresh to check publication status.' };
  return { code: 'PUBLISH_ERROR', status: 500, message: 'Could not confirm publication. Refresh to check status.' };
}

export class PublicationTrace {
  readonly ref = randomUUID().slice(0, 12);
  stage = 'request';
  attempt = 1;

  log(error: unknown, event: 'failed' | 'retry' | 'recovered' | 'unlock' | 'sync' | 'verify') {
    const failure = describeFailure(error);
    const record = {
      event: 'cms.publish.' + event,
      ref: this.ref,
      stage: this.stage,
      attempt: this.attempt,
      code: failure.code,
      notionCode: isNotionClientError(error) ? error.code : undefined,
      networkCode: networkCode(error),
    };
    if (event === 'failed' || event === 'sync') console.error(JSON.stringify(record));
    else console.warn(JSON.stringify(record));
    return failure;
  }
}
