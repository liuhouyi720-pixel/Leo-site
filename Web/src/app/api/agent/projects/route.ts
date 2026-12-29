import { NextRequest, NextResponse } from 'next/server';
import { getAgentProjects } from '@/lib/agent';

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('slug');
  const data = await getAgentProjects(slug);

  if (slug && !data) {
    return NextResponse.json(
      { error: 'Project not found', slug },
      { status: 404 }
    );
  }

  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
