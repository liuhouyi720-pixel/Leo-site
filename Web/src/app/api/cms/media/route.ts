import { origin, owner } from '@/lib/cms/auth';
import { CmsError, pageId } from '@/lib/cms/model';
import { archive, authorizeUpload, confirmUpload, library, reserve } from '@/lib/cms/library';
import { draftMedia, saveMedia } from '@/lib/cms/notion';

export const maxDuration = 60;

export async function POST(request: Request) {
  if (
    !(await owner()) ||
    request.headers.get('origin') !== origin() ||
    request.headers.get('content-type') !== 'application/json'
  )
    return new Response(null, { status: 403 });
  try {
    const body = await request.json();
    const { action, hash, id } = body;
    if (body.type) return Response.json(await authorizeUpload(request, body));
    switch (action) {
      case 'library':
        return Response.json(await library());
      case 'load':
        return Response.json(await draftMedia(pageId(id)));
      case 'save':
        return Response.json(await saveMedia(pageId(id), body.items, body.revision));
      case 'reserve':
        return Response.json(await reserve(hash, body.size, body.preset));
      case 'confirm':
        return Response.json(await confirmUpload(hash));
      case 'archive':
        await archive(hash, body.archived);
        return Response.json({ ok: true });
      default:
        throw new CmsError('Unknown media action.');
    }
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof CmsError
            ? error.message
            : 'Request failed. Check the connection and retry.',
      },
      { status: 409 },
    );
  }
}
