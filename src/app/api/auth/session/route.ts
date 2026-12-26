import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase-rice';
import { formatE164Phone, isValidE164 } from '@/lib/countries';
import {
  SB_ACCESS_COOKIE,
  SB_REFRESH_COOKIE,
  fetchAuthProviderStatus,
  fetchProfileRow,
  getSupabaseUserFromToken,
  refreshSupabaseSession,
  sanitizeRole,
  setEncryptedAuthCookies,
  toSessionUser,
  unsealTokenCookie,
  type RiceAuthChannel,
  type RiceUserRole,
} from '@/lib/supabase-auth-server';

export const dynamic = 'force-dynamic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: NextRequest) {
  const providers = await fetchAuthProviderStatus();
  const accessToken = unsealTokenCookie(req.cookies.get(SB_ACCESS_COOKIE)?.value);
  const refreshToken = unsealTokenCookie(req.cookies.get(SB_REFRESH_COOKIE)?.value);

  let sbUser = accessToken ? await getSupabaseUserFromToken(accessToken) : null;
  let activeAccess = accessToken;
  let refreshedTokens: { access_token: string; refresh_token: string } | null = null;

  if (!sbUser && refreshToken) {
    const refreshed = await refreshSupabaseSession(refreshToken);
    if (refreshed) {
      sbUser = refreshed.user;
      activeAccess = refreshed.access_token;
      refreshedTokens = {
        access_token: refreshed.access_token,
        refresh_token: refreshed.refresh_token,
      };
    }
  }

  if (!sbUser) {
    return NextResponse.json({ authenticated: false, user: null, providers });
  }

  const profile = await fetchProfileRow(sbUser.id, activeAccess);
  const user = toSessionUser(sbUser, profile);
  const res = NextResponse.json({ authenticated: true, user, providers });
  if (refreshedTokens) {
    setEncryptedAuthCookies(res, refreshedTokens.access_token, refreshedTokens.refresh_token);
  }
  return res;
}

export async function POST(req: NextRequest) {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) {
    return NextResponse.json({ error: 'Supabase Auth is not configured on the server.' }, { status: 500 });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      action?: 'send_otp' | 'verify_otp' | 'update_profile';
      channel?: 'email' | 'phone';
      email?: string;
      dialCode?: string;
      phone?: string;
      countryIso?: string;
      name?: string;
      role?: RiceUserRole;
      district?: string;
      otp?: string;
    };

    const action = body.action || 'send_otp';
    const channel: Extract<RiceAuthChannel, 'email' | 'phone'> =
      body.channel === 'phone' ? 'phone' : 'email';
    const role = sanitizeRole(body.role);
    const countryIso = String(body.countryIso || 'IN').trim().toUpperCase().slice(0, 4) || 'IN';
    const dialCode = String(body.dialCode || '+91').trim();
    const name = String(body.name || '').trim().slice(0, 64);
    const district = String(body.district || 'Global Hub').trim().slice(0, 64);

    if (action === 'update_profile') {
      const accessToken = unsealTokenCookie(req.cookies.get(SB_ACCESS_COOKIE)?.value);
      const sbUser = accessToken ? await getSupabaseUserFromToken(accessToken) : null;
      if (!sbUser) {
        return NextResponse.json({ error: 'Active Supabase session required.' }, { status: 401 });
      }
      const patchRes = await fetch(
        `${cfg.url}/rest/v1/rice_user_profiles?id=eq.${encodeURIComponent(sbUser.id)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: cfg.anonKey,
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify({
            role,
            ...(name ? { full_name: name } : {}),
            ...(district ? { district } : {}),
            updated_at: new Date().toISOString(),
          }),
        }
      );
      if (!patchRes.ok) {
        return NextResponse.json({ error: 'Failed to update Supabase user profile.' }, { status: 400 });
      }
      const rows = (await patchRes.json()) as Array<Record<string, unknown>>;
      return NextResponse.json({
        authenticated: true,
        user: toSessionUser(sbUser, rows[0] || null),
      });
    }

    let targetEmail = '';
    let targetPhoneE164 = '';
    if (channel === 'email') {
      targetEmail = String(body.email || '').trim().toLowerCase();
      if (!EMAIL_REGEX.test(targetEmail)) {
        return NextResponse.json({ error: 'Enter a valid email address for Supabase Email OTP.' }, { status: 400 });
      }
    } else {
      const rawPhone = String(body.phone || '').trim();
      targetPhoneE164 = rawPhone.startsWith('+')
        ? `+${rawPhone.replace(/\D/g, '')}`
        : formatE164Phone(dialCode, rawPhone);
      if (!isValidE164(targetPhoneE164)) {
        return NextResponse.json(
          { error: `Invalid E.164 phone number for ${countryIso} (${dialCode}). Enter local digits without leading 0.` },
          { status: 400 }
        );
      }
    }

    if (action === 'send_otp') {
      const otpPayload =
        channel === 'email'
          ? {
              email: targetEmail,
              create_user: true,
              data: {
                full_name: name || targetEmail.split('@')[0],
                role,
                country_iso: countryIso,
                dial_code: dialCode,
                district,
              },
            }
          : {
              phone: targetPhoneE164,
              create_user: true,
              data: {
                full_name: name || targetPhoneE164,
                role,
                country_iso: countryIso,
                dial_code: dialCode,
                district,
              },
            };

      const sbRes = await fetch(`${cfg.url}/auth/v1/otp`, {
        method: 'POST',
        headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(otpPayload),
        signal: AbortSignal.timeout(8000),
      });

      const sbJson = (await sbRes.json().catch(() => ({}))) as {
        msg?: string;
        message?: string;
        error_description?: string;
        error_code?: string;
      };

      if (!sbRes.ok) {
        const rawMsg = sbJson.msg || sbJson.message || sbJson.error_description || 'Supabase OTP dispatch rejected';
        const isPhoneDisabled = channel === 'phone' && /phone|sms|provider|disabled/i.test(rawMsg);
        return NextResponse.json(
          {
            error: isPhoneDisabled
              ? `International E.164 SMS OTP (${targetPhoneE164}) is ready in schema, but SMS credentials (Twilio/MSG91/Vonage) are not enabled yet in Supabase Authentication -> Providers -> Phone (project etubeaexgiirbszlngbo). Use Email OTP or OAuth above.`
              : rawMsg,
            phoneProviderDisabled: isPhoneDisabled,
            errorCode: sbJson.error_code || null,
          },
          { status: sbRes.status >= 400 ? sbRes.status : 400 }
        );
      }

      return NextResponse.json({
        ok: true,
        step: 'otp_sent',
        channel,
        target: channel === 'email' ? targetEmail : targetPhoneE164,
        provider: 'supabase_auth',
        message:
          channel === 'email'
            ? `Supabase Auth dispatched an Email OTP to ${targetEmail}. Check your inbox and enter the 6-digit code.`
            : `Supabase Auth dispatched an SMS OTP to ${targetPhoneE164}. Enter the 6-digit code.`,
      });
    }

    if (action === 'verify_otp') {
      const token = String(body.otp || '').replace(/\s+/g, '');
      if (!/^\d{6,8}$/.test(token)) {
        return NextResponse.json({ error: 'Enter the 6-digit Supabase OTP code.' }, { status: 400 });
      }

      const verifyPayload =
        channel === 'email'
          ? { email: targetEmail, token, type: 'email' }
          : { phone: targetPhoneE164, token, type: 'sms' };

      const verifyRes = await fetch(`${cfg.url}/auth/v1/verify`, {
        method: 'POST',
        headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(verifyPayload),
        signal: AbortSignal.timeout(8000),
      });

      const verifyJson = (await verifyRes.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        user?: { id: string; email?: string | null; phone?: string | null; created_at?: string; user_metadata?: Record<string, unknown> };
        msg?: string;
        error_description?: string;
      };

      if (!verifyRes.ok || !verifyJson.access_token || !verifyJson.refresh_token || !verifyJson.user) {
        return NextResponse.json(
          { error: verifyJson.msg || verifyJson.error_description || 'Invalid or expired Supabase OTP token.' },
          { status: 401 }
        );
      }

      await fetch(`${cfg.url}/rest/v1/rice_user_profiles?id=eq.${encodeURIComponent(verifyJson.user.id)}`, {
        method: 'PATCH',
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${verifyJson.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role,
          country_iso: countryIso,
          dial_code: dialCode,
          ...(name ? { full_name: name } : {}),
          ...(district ? { district } : {}),
          auth_channel: channel,
          updated_at: new Date().toISOString(),
        }),
      }).catch(() => {});

      const profile = await fetchProfileRow(verifyJson.user.id, verifyJson.access_token);
      const sessionUser = toSessionUser(verifyJson.user, profile);

      const res = NextResponse.json({
        authenticated: true,
        provider: 'supabase_auth',
        encryption: 'AES-256-GCM+HKDF-SHA256',
        user: sessionUser,
      });
      setEncryptedAuthCookies(res, verifyJson.access_token, verifyJson.refresh_token);
      return res;
    }

    return NextResponse.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Unable to process Supabase Auth request.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const cfg = getSupabaseConfig();
  const accessToken = unsealTokenCookie(req.cookies.get(SB_ACCESS_COOKIE)?.value);
  if (cfg.configured && accessToken) {
    await fetch(`${cfg.url}/auth/v1/logout`, {
      method: 'POST',
      headers: { apikey: cfg.anonKey, Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(3000),
    }).catch(() => {});
  }
  const res = NextResponse.json({ authenticated: false, user: null });
  res.cookies.delete(SB_ACCESS_COOKIE);
  res.cookies.delete(SB_REFRESH_COOKIE);
  res.cookies.delete('rice_session');
  return res;
}
