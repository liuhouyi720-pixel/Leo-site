import { upload, uploadPresigned } from '@vercel/blob/client';
import { mobilePath, type LibraryItem } from '@/lib/photo';

const api = '/api/cms/media';

export async function request<T>(action: string, data: object = {}): Promise<T> {
  const result = await fetch(api, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...data }),
    cache: 'no-store',
  });
  if (result.status === 403) throw Error('Session expired. Reload Studio to sign in again.');
  const body = await result.json();
  if (!result.ok) throw Error(body.error || 'Connection interrupted. Retry.');
  return body;
}

export async function sendPhoto(
  hash: string,
  blob: Blob,
  preset: string,
  progress: (value: number) => void,
) {
  const { stored, presigned } = await request<{ stored: boolean; presigned: boolean }>('reserve', {
    hash,
    size: blob.size,
    preset,
  });
  if (!stored) {
    try {
      const send = presigned ? uploadPresigned : upload;
      await send(mobilePath(hash), blob, {
        access: 'private',
        contentType: 'image/jpeg',
        handleUploadUrl: api,
        onUploadProgress: ({ percentage }) => progress(Math.round(percentage)),
      });
    } catch {
      // A dropped response can follow a successful PUT. Confirmation is idempotent.
    }
  }
  progress(100);
  return request<LibraryItem>('confirm', { hash });
}
