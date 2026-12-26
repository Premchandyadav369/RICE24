import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase-rice';
import { unsealJsonAesGcm } from '@/lib/crypto-seal';
import {
  SB_PKCE_COOKIE,
  fetchProfileRow,
  setEncryptedAuthCookies,
  type RiceUserRole,
} from '@/lib/supabase-auth-server';

export const dynamic = 'force-dynamic';

interface SealedPkceState {
  verifier: string;
  provider: string;
  role: RiceUserRole;
  countryIso: string;
  dialCode: string;
  nextPath: string;
}

export async function GET(req: NextRequest) {
  const cfg = getSupabaseConfig();
  const reqUrl = new URL(req.url);
  const code = reqUrl.searchParams.get('code');
  const oauthErr = reqUrl.searchParams.get('error_description') || reqUrl.searchParams.get('error');

  const pkceState = unsealJsonAesGcm<SealedPkceState>(req.cookies.get(SB_PKCE_COOKIE)?.value);
  const nextPath =
    pkceState?.nextPath && pkceState.nextPath.startsWith('/') && !pkceState.nextPath.startsWith('//')
      ? pkceState.nextPath
      : '/';

  const redirectWithNotice = (msg: string) => {
    const res = NextResponse.redirect(
      new URL(`${nextPath}${nextPath.includes('?') ? '&' : '?'}auth_notice=${encodeURIComponent(msg)}`, reqUrl.origin)
    );
    res.cookies.delete(SB_PKCE_COOKIE);
    return res;
  };

  if (oauthErr) {
    return redirectWithNotice(oauthErr);
  }
  if (!cfg.configured || !code || !pkceState?.verifier) {
    return redirectWithNotice('OAuth callback state expired or missing PKCE verifier. Please retry sign-in.');
  }

  try {
    const tokenRes = await fetch(`${cfg.url}/auth/v1/token?grant_type=pkce`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        auth_code: code,
        code_verifier: pkceState.verifier,
      }),
      signal: AbortSignal.timeout(8000),
    });

    const tokenJson = (await tokenRes.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      user?: { id: string };
      error_description?: string;
      msg?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token || !tokenJson.refresh_token || !tokenJson.user) {
      return redirectWithNotice(
        tokenJson.error_description || tokenJson.msg || 'Supabase PKCE token exchange failed.'
      );
    }

    await fetch(`${cfg.url}/rest/v1/rice_user_profiles?id=eq.${encodeURIComponent(tokenJson.user.id)}`, {
      method: 'PATCH',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${tokenJson.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: pkceState.role,
        country_iso: pkceState.countryIso,
        dial_code: pkceState.dialCode,
        oauth_provider: pkceState.provider,
        auth_channel: 'email',
        updated_at: new Date().toISOString(),
      }),
    }).catch(() => {});

    await fetchProfileRow(tokenJson.user.id, tokenJson.access_token);

    const res = NextResponse.redirect(new URL(nextPath, reqUrl.origin));
    setEncryptedAuthCookies(res, tokenJson.access_token, tokenJson.refresh_token);
    res.cookies.delete(SB_PKCE_COOKIE);
    return res;
  } catch {
    return redirectWithNotice('Unable to complete Supabase OAuth PKCE handshake.');
  }
}
