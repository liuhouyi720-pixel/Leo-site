import { get } from '@vercel/blob';
import { owner } from '@/lib/cms/auth';
import { mediaPath, publicCatalog } from '@/lib/cms/storage';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  const missing = () =>
    new Response(null, { status: 404, headers: { 'Cache-Control': 'private, no-store' } });
  if (!/^[0-9a-f]{64}$/.test(hash)) return missing();
  const live = Object.values(await publicCatalog()).some(
    (e) => e.live && e.current.photos.some((photo) => photo.hash === hash),
  );
  if (!live && !(await owner())) return missing();
  const small = new URL(request.url).searchParams.get('size') === '640';
  const file = await get(mediaPath(hash, small), { access: 'private' });
  if (!file?.stream) return missing();
  return new Response(file.stream, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
