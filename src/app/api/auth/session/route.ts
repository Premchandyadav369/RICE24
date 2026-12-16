import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export type RiceUserRole = 'farmer' | 'fpo' | 'buyer' | 'investor';

export interface RiceSessionUser {
  phone: string;
  name: string;
  role: RiceUserRole;
  district: string;
  issuedAt: string;
}

const COOKIE_NAME = 'rice_session';

function getSecret(): string {
  return process.env.RICE_AUTH_SECRET || process.env.GROQ_API_KEY || 'rice-bharat-dev-hmac-secret-2026';
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac('sha256', getSecret()).update(payloadB64).digest('base64url');
}

function decodeCookie(raw: string | undefined): RiceSessionUser | null {
  if (!raw || !raw.includes('.')) return null;
  const [payloadB64, sig] = raw.split('.');
  if (!payloadB64 || !sig) return null;
  const expected = signPayload(payloadB64);
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as RiceSessionUser;
    if (!parsed?.phone || !parsed?.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const rawCookie = req.cookies.get(COOKIE_NAME)?.value;
  const user = decodeCookie(rawCookie);
  return NextResponse.json({
    authenticated: Boolean(user),
    user,
    demoOtpHint: 'Use OTP 123456 for instant role-scoped sandbox session',
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      phone?: string;
      name?: string;
      role?: RiceUserRole;
      district?: string;
      otp?: string;
    };

    const phone = String(body.phone || '9030822369').replace(/\D/g, '').slice(-10);
    if (phone.length < 10) {
      return NextResponse.json({ error: 'Valid 10-digit Indian mobile number required' }, { status: 400 });
    }

    const otp = String(body.otp || '123456').trim();
    if (otp !== '123456' && !/^\d{6}$/.test(otp)) {
      return NextResponse.json({ error: 'Invalid OTP (use 123456 for sandbox demo)' }, { status: 401 });
    }

    const role: RiceUserRole =
      body.role === 'fpo' || body.role === 'buyer' || body.role === 'investor' ? body.role : 'farmer';

    const user: RiceSessionUser = {
      phone: `+91-${phone}`,
      name: String(body.name || `${role.toUpperCase()} Partner`).trim().slice(0, 60),
      role,
      district: String(body.district || 'Pan-India Hub').trim().slice(0, 60),
      issuedAt: new Date().toISOString(),
    };

    const payloadB64 = Buffer.from(JSON.stringify(user), 'utf8').toString('base64url');
    const token = `${payloadB64}.${signPayload(payloadB64)}`;

    const res = NextResponse.json({ authenticated: true, user });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === 'production',
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Unable to sign in session' }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false, user: null });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
