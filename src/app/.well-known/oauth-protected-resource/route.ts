import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  return NextResponse.json(
    {
      resource: origin,
      authorization_servers: [`${origin}/.well-known/oauth-authorization-server`],
      bearer_methods_supported: ['header'],
      scopes_supported: [
        'agri:read',
        'weather:read',
        'mandi:read',
        'khata:write',
        'fpo:operate',
        'b2b:rfq',
        'mcp:pro',
      ],
      resource_documentation: `${origin}/llms.txt`,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    }
  );
}
