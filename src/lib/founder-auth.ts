import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const FOUNDER_COOKIE_NAME = 'rice_founder_session';

function getSigningSecret(): string {
  return (
    getEnvKey('RICE_FOUNDER_SECRET') ||
    getEnvKey('RICE_AUTH_SECRET') ||
    getEnvKey('GROQ_API_KEY') ||
    'rice-prem-private-equilibrium-hmac-2026'
  );
}

function getExpectedPasskey(): string {
  return getEnvKey('RICE_FOUNDER_PASSKEY') || 'RICE-PREM-369';
}

export function verifyFounderPasskey(candidate: string): boolean {
  const expected = Buffer.from(getExpectedPasskey(), 'utf8');
  const provided = Buffer.from(String(candidate || '').trim(), 'utf8');
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(expected, provided);
}

export function createFounderToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'prem-founder',
      scope: 'game-theory-lab',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyFounderToken(rawToken: string | undefined): boolean {
  if (!rawToken || !rawToken.includes('.')) return false;
  const [payloadB64, sig] = rawToken.split('.');
  if (!payloadB64 || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub?: string;
      scope?: string;
      exp?: number;
    };
    if (parsed.sub !== 'prem-founder' || parsed.scope !== 'game-theory-lab') return false;
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function isFounderRequestAuthenticated(req: NextRequest): boolean {
  const token = req.cookies.get(FOUNDER_COOKIE_NAME)?.value;
  return verifyFounderToken(token);
}
