import { NextRequest, NextResponse } from 'next/server';
import { getAgentPerspectives } from '@/lib/agent';

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('slug');
  const lang = request.nextUrl.searchParams.get('lang');
  const data = await getAgentPerspectives(slug, lang);

  if (slug && !data) {
    return NextResponse.json(
      { error: 'Article not found', slug },
      { status: 404 }
    );
  }

  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
