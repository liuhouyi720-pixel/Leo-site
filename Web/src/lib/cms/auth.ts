import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { pageId, required } from './model';

// This check never calls an external service or reveals settings to a visitor.
export function hasPreviewSettings() {
  try {
    origin();
    required('CMS_GITHUB_CLIENT_ID');
    required('CMS_GITHUB_CLIENT_SECRET');
    required('NOTION_TOKEN');
    required('BLOB_READ_WRITE_TOKEN');
    return (
      /^\d+$/.test(required('CMS_OWNER_ID')) &&
      required('CMS_SECRET').length >= 32 &&
      pageId(required('NOTION_ARTICLES_ID')) !== pageId(required('NOTION_GALLERY_ID'))
    );
  } catch {
    return false;
  }
}

export function origin() {
  const url = new URL(required('CMS_ORIGIN'));
  if (url.protocol !== 'https:' && url.hostname !== 'localhost') throw new Error('Use HTTPS.');
  return url.origin;
}

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: origin().startsWith('https:'),
    sameSite: 'lax',
    path: '/',
    maxAge,
  } as const;
}

function mac(value: string) {
  const secret = required('CMS_SECRET');
  if (secret.length < 32) throw new Error('Invalid session key');
  return createHmac('sha256', secret)
    .update(origin() + ':' + value)
    .digest('base64url');
}

export function sign(purpose: string, payload: string, seconds: number) {
  const value = Buffer.from(JSON.stringify([payload, Date.now() + seconds * 1000])).toString(
    'base64url',
  );
  return value + '.' + mac(purpose + ':' + value);
}

export function verify(purpose: string, token?: string): string | undefined {
  if (!token) return;
  const [value, signature, extra] = token.split('.');
  if (extra !== undefined) return;
  const expected = Buffer.from(mac(purpose + ':' + value));
  const received = Buffer.from(signature || '');
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return;
  const [payload, expires] = JSON.parse(Buffer.from(value, 'base64url').toString());
  if (expires > Date.now()) return payload;
}

export async function owner() {
  const session = (await cookies()).get('cms-session')?.value;
  return Boolean(session && verify('session', session) === required('CMS_OWNER_ID'));
}
