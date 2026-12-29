import { NextRequest, NextResponse } from 'next/server';

function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;

  let markdownQ = -1;
  let htmlQ = -1;

  for (const part of acceptHeader.split(',')) {
    const [rawType, ...params] = part.trim().toLowerCase().split(';');
    const type = rawType.trim();
    let q = 1;

    for (const param of params) {
      const [key, value] = param.trim().split('=');
      if (key === 'q' && value !== undefined) {
        const parsed = Number.parseFloat(value);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }

    if (type === 'text/markdown' || type === 'text/x-markdown') {
      markdownQ = Math.max(markdownQ, q);
    } else if (type === 'text/html' || type === 'application/xhtml+xml') {
      htmlQ = Math.max(htmlQ, q);
    }
  }

  return markdownQ > 0 && markdownQ >= htmlQ;
}

export function proxy(request: NextRequest) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return NextResponse.next();
  }

  const requestedPath = request.nextUrl.pathname;
  const isMarkdownExt = requestedPath.endsWith('.md');

  if (isMarkdownExt || prefersMarkdown(request.headers.get('accept'))) {
    const target = new URL('/api/agent/llms', request.url);
    target.searchParams.set('path', requestedPath);

    const lang = request.nextUrl.searchParams.get('lang');
    if (lang) {
      target.searchParams.set('lang', lang);
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-agent-path', requestedPath);
    if (lang) {
      requestHeaders.set('x-agent-lang', lang);
    }

    const response = NextResponse.rewrite(target, {
      request: {
        headers: requestHeaders,
      },
    });
    if (!isMarkdownExt) {
      response.headers.set('Vary', 'Accept');
    }
    return response;
  }

  const response = NextResponse.next();
  response.headers.append('Vary', 'Accept');
  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|llms\\.txt|favicon\\.ico|.*\\.(?:png|jpe?g|webp|gif|svg|ico|pdf|docx?|css|js|mjs|json|xml|txt|woff2?|mp4|webm|html)$).*)',
  ],
};
