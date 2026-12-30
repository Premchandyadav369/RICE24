import { NextRequest, NextResponse } from 'next/server';

const KNOWN_MARKDOWN_PATHS = new Set([
  '/',
  '/app',
  '/investors',
  '/digital-twin',
  '/mcp',
  '/about',
  '/privacy',
  '/contact',
]);

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/.well-known') ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const accept = (req.headers.get('accept') || '').toLowerCase();
  const wantsMarkdown =
    accept.includes('text/markdown') &&
    (!accept.includes('text/html') || accept.indexOf('text/markdown') < accept.indexOf('text/html'));

  if (wantsMarkdown) {
    const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';
    if (!KNOWN_MARKDOWN_PATHS.has(normalized)) {
      const notFoundMd = `# 404 — Page Not Found (${normalized})

The requested path \`${normalized}\` does not exist on **RICE Bharat**.

Use one of our live machine-readable indexes or routes instead:
- [Site Index for AI Agents (/llms.txt)](/llms.txt)
- [XML Sitemap (/sitemap.xml)](/sitemap.xml)
- [Farmer & B2B Home (/)](/)
- [Mobile SuperApp & B2B Terminal (/app)](/app)
- [Open-Core 64-Tool RICE MCP Studio (/mcp)](/mcp)
- [Institutional Investor Data Room (/investors)](/investors)
`;
      return new NextResponse(notFoundMd, {
        status: 404,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          Vary: 'Accept',
        },
      });
    }

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-rice-md-path', normalized);
    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = '/api/markdown';
    rewriteUrl.searchParams.set('path', normalized);
    return NextResponse.rewrite(rewriteUrl, { request: { headers: requestHeaders } });
  }

  const response = NextResponse.next();
  const existingVary = response.headers.get('Vary') || '';
  if (!existingVary.toLowerCase().includes('accept')) {
    response.headers.set('Vary', existingVary ? `${existingVary}, Accept` : 'Accept');
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
