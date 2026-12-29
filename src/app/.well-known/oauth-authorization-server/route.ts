import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  return NextResponse.json(
    {
      issuer: origin,
      authorization_endpoint: `${origin}/api/auth/oauth`,
      token_endpoint: `${origin}/api/auth/callback`,
      registration_endpoint: `${origin}/api/auth/session`,
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none', 'client_secret_post'],
      scopes_supported: [
        'agri:read',
        'weather:read',
        'mandi:read',
        'khata:write',
        'fpo:operate',
        'b2b:rfq',
        'mcp:pro',
      ],
      service_documentation: `${origin}/mcp`,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    }
  );
}
