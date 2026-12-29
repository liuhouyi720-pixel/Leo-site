import { NextResponse } from 'next/server';
import { getAgentProfile } from '@/lib/agent';

export async function GET() {
  const profile = await getAgentProfile();
  return NextResponse.json(profile, {
    headers: {
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
