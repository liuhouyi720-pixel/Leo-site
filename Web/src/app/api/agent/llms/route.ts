import { NextRequest, NextResponse } from 'next/server';
import { getMarkdownForPath } from '@/lib/agent';

export async function GET(request: NextRequest) {
  const targetPath =
    request.headers.get('x-agent-path') || request.nextUrl.searchParams.get('path') || '/';
  const markdown = await getMarkdownForPath(targetPath);

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
