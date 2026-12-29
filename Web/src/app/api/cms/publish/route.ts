import { revalidatePath } from 'next/cache';
import { owner, origin } from '@/lib/cms/auth';
import { pageId } from '@/lib/cms/model';
import { PublicationTrace } from '@/lib/cms/diagnostics';
import { publish } from '@/lib/cms/publish';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(request: Request) {
  if (
    !(await owner()) ||
    request.headers.get('origin') !== origin() ||
    request.headers.get('content-type') !== 'application/json'
  )
    return new Response(null, { status: 403 });
  const trace = new PublicationTrace();
  try {
    const { id, action, generation, revision } = await request.json();
    if (!['publish', 'unpublish', 'rollback'].includes(action))
      return new Response(null, { status: 400 });
    const result = await publish(pageId(id), action, generation, revision, trace);
    trace.stage = 'site.revalidate';
    for (const path of [
      '/',
      '/gallery',
      '/perspectives',
      '/article',
      '/article/' + result.current.slug,
    ])
      revalidatePath(path);
    return Response.json({
      live: result.live,
      date: result.current.date,
      generation: result.generation,
      rollback: !!result.previous,
    });
  } catch (error) {
    const { code, status, message } = trace.log(error, 'failed');
    return Response.json(
      { error: message, code, stage: trace.stage, ref: trace.ref },
      { status },
    );
  }
}
