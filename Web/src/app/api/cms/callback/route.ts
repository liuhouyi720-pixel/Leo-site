import { NextRequest, NextResponse } from 'next/server';
import { cookieOptions, origin, sign, verify } from '@/lib/cms/auth';
import { required } from '@/lib/cms/model';

export async function GET(request: NextRequest) {
  const denied = () =>
    new Response('Sign-in failed. Reopen the Notion link with the owner account.', { status: 403 });
  try {
    const login = verify('login', request.cookies.get('cms-login')?.value);
    const [state, id, verifier] = login?.split(':') || [];
    const query = request.nextUrl.searchParams;
    const code = query.get('code');
    if (!code || !state || state !== query.get('state')) return denied();
    const token = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      body: new URLSearchParams({
        client_id: required('CMS_GITHUB_CLIENT_ID'),
        client_secret: required('CMS_GITHUB_CLIENT_SECRET'),
        code,
        code_verifier: verifier,
        redirect_uri: origin() + '/api/cms/callback',
      }),
    });
    const { access_token } = await token.json();
    if (!token.ok || !access_token) return denied();
    const user = await fetch('https://api.github.com/user', {
      headers: { Authorization: 'Bearer ' + access_token },
      cache: 'no-store',
    });
    const owner = required('CMS_OWNER_ID');
    if (!user.ok || !/^\d+$/.test(owner) || String((await user.json()).id) !== owner)
      return denied();
    const response = NextResponse.redirect(origin() + (id === 'studio' ? '/studio' : '/preview/' + id));
    response.cookies.delete('cms-login');
    response.cookies.set('cms-session', sign('session', owner, 28800), cookieOptions(28800));
    return response;
  } catch {
    return denied();
  }
}
