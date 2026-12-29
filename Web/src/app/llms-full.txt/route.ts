import { NextResponse } from 'next/server';
import { getLlmsFullMarkdown } from '@/lib/agent';

export async function GET() {
  const markdown = await getLlmsFullMarkdown();
  return new NextResponse(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
