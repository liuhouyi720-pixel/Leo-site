import { randomBytes, createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { cookieOptions, origin, sign } from '@/lib/cms/auth';
import { pageId, required } from '@/lib/cms/model';

export function GET(request: NextRequest) {
  try {
    const target = request.nextUrl.searchParams.get('id');
    const id = target === 'studio' ? target : pageId(target || '');
    const state = randomBytes(32).toString('hex');
    const verifier = randomBytes(32).toString('base64url');
    const url = new URL('https://github.com/login/oauth/authorize');
    url.search = new URLSearchParams({
      client_id: required('CMS_GITHUB_CLIENT_ID'),
      redirect_uri: origin() + '/api/cms/callback',
      state,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
      scope: '',
    }).toString();
    const response = NextResponse.redirect(url);
    response.cookies.set(
      'cms-login',
      sign('login', [state, id, verifier].join(':'), 600),
      cookieOptions(600),
    );
    return response;
  } catch {
    return new Response('Check your preview link and CMS settings.', { status: 400 });
  }
}
