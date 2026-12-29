import { NextRequest, NextResponse } from 'next/server';
import { getLlmsTxtContent, readSitePage, SITE_ROUTES_INDEX } from '@/lib/site-knowledge';

export const dynamic = 'force-dynamic';

const KNOWN_PATHS = new Set([
  '/',
  '/app',
  '/investors',
  '/digital-twin',
  '/mcp',
  '/about',
  '/privacy',
  '/contact',
]);

export async function GET(req: NextRequest) {
  const rawPath =
    req.headers.get('x-rice-md-path') ||
    req.nextUrl.searchParams.get('path') ||
    (req.nextUrl.pathname !== '/api/markdown' ? req.nextUrl.pathname : '/');
  const normalizedPath = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '') || '/';

  if (!KNOWN_PATHS.has(normalizedPath)) {
    const notFoundMd = `# 404 — Page Not Found (${normalizedPath})

The requested route \`${normalizedPath}\` does not exist on **RICE Bharat**.

Use one of our live machine-readable indexes or routes instead:
- [Site Index for AI Agents (/llms.txt)](/llms.txt)
- [XML Sitemap (/sitemap.xml)](/sitemap.xml)
- [Farmer & B2B Home (/)](/)
- [Mobile SuperApp & B2B Terminal (/app)](/app)
- [Open-Core 57-Tool RICE MCP Studio (/mcp)](/mcp)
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

  const pageDoc = readSitePage(normalizedPath);
  const llms = normalizedPath === '/' ? `\n\n---\n\n${getLlmsTxtContent()}` : '';
  const allLinks = SITE_ROUTES_INDEX.map((r) => `- [${r.title}](${r.slug})`).join('\n');

  const md = `# ${pageDoc.title || 'RICE Bharat — The Operating System for Indian Agriculture'}

> Route: \`${normalizedPath}\` | Language Support: English & Telugu | MCP Endpoint: \`/api/rice-mcp/rpc\`

${pageDoc.summary || ''}

${
  pageDoc.highlights && pageDoc.highlights.length > 0
    ? `## Key Capabilities\n${pageDoc.highlights.map((h) => `- ${h}`).join('\n')}`
    : ''
}

## Available Routes on RICE Bharat
${allLinks}

## Developer & Agent Endpoints
- MCP Discovery: \`/.well-known/mcp.json\`
- Streamable HTTP JSON-RPC 2.0: \`/api/rice-mcp/rpc\`
- OAuth 2.0 Discovery: \`/.well-known/oauth-authorization-server\`
- Protected Resource Scopes: \`/.well-known/oauth-protected-resource\`
- Streaming Copilot API: \`POST /api/chat\`${llms}
`;

  return new NextResponse(md, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  });
}
