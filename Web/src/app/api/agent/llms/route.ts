import { NextRequest, NextResponse } from 'next/server';
import { getMarkdownResponseForPath } from '@/lib/agent';

export async function GET(request: NextRequest) {
  const targetPath =
    request.headers.get('x-agent-path') || request.nextUrl.searchParams.get('path') || '/';
  const lang =
    request.headers.get('x-agent-lang') || request.nextUrl.searchParams.get('lang');
  const { markdown, status } = await getMarkdownResponseForPath(targetPath, lang);

  return new NextResponse(markdown, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'Cache-Control':
        status === 200 ? 'public, s-maxage=300, stale-while-revalidate=600' : 'no-store',
    },
  });
}
