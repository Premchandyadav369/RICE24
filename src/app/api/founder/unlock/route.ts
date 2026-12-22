import { NextRequest, NextResponse } from 'next/server';
import {
  FOUNDER_COOKIE_NAME,
  createFounderToken,
  isFounderRequestAuthenticated,
  verifyFounderPasskey,
} from '@/lib/founder-auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return NextResponse.json({
    authenticated: isFounderRequestAuthenticated(req),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as { passkey?: string };
    if (!verifyFounderPasskey(body.passkey || '')) {
      return NextResponse.json({ error: 'Invalid founder passkey' }, { status: 401 });
    }
    const token = createFounderToken();
    const isHttps =
      req.nextUrl.protocol === 'https:' ||
      req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() === 'https';
    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(FOUNDER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
      secure: isHttps,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(FOUNDER_COOKIE_NAME);
  return res;
}
