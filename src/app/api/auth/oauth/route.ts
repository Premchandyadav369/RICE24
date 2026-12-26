import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase-rice';
import { createPkcePair, sealJsonAesGcm } from '@/lib/crypto-seal';
import {
  SB_PKCE_COOKIE,
  cookieOpts,
  fetchAuthProviderStatus,
  sanitizeRole,
} from '@/lib/supabase-auth-server';

export const dynamic = 'force-dynamic';

type SupportedOAuthProvider = 'google' | 'github';

export async function GET(req: NextRequest) {
  const cfg = getSupabaseConfig();
  const reqUrl = new URL(req.url);
  const rawProvider = String(reqUrl.searchParams.get('provider') || 'google').toLowerCase();
  const provider: SupportedOAuthProvider = rawProvider === 'github' ? 'github' : 'google';
  const role = sanitizeRole(reqUrl.searchParams.get('role'));
  const countryIso = String(reqUrl.searchParams.get('country_iso') || 'IN').toUpperCase().slice(0, 4);
  const dialCode = String(reqUrl.searchParams.get('dial_code') || '+91').slice(0, 8);
  const rawNext = reqUrl.searchParams.get('next') || '/';
  const nextPath = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  if (!cfg.configured) {
    return NextResponse.redirect(new URL(`${nextPath}?auth_notice=Supabase+Auth+not+configured`, reqUrl.origin));
  }

  // Check dynamically if provider is enabled in Supabase GoTrue before redirecting out
  const status = await fetchAuthProviderStatus();
  if (!status.oauth[provider]) {
    const label = provider === 'google' ? 'Google' : 'GitHub';
    const msg = `${label} OAuth is wired via PKCE S256, but ${label} Client ID/Secret needs to be enabled in Supabase Dashboard (${status.projectRef} -> Authentication -> Providers -> ${label}). Email OTP is live right now.`;
    return NextResponse.redirect(
      new URL(`${nextPath}${nextPath.includes('?') ? '&' : '?'}auth_notice=${encodeURIComponent(msg)}`, reqUrl.origin)
    );
  }

  const { verifier, challenge } = createPkcePair();
  const redirectTo = `${reqUrl.origin}/api/auth/callback`;

  const authUrl = new URL(`${cfg.url}/auth/v1/authorize`);
  authUrl.searchParams.set('provider', provider);
  authUrl.searchParams.set('redirect_to', redirectTo);
  authUrl.searchParams.set('code_challenge', challenge);
  authUrl.searchParams.set('code_challenge_method', 's256');
  if (provider === 'google') {
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
  }

  const sealedState = sealJsonAesGcm({
    verifier,
    provider,
    role,
    countryIso,
    dialCode,
    nextPath,
  });

  const res = NextResponse.redirect(authUrl.toString());
  res.cookies.set(SB_PKCE_COOKIE, sealedState, cookieOpts(600));
  return res;
}
