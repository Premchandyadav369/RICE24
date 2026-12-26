import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase-rice';
import { formatE164Phone, isValidE164 } from '@/lib/countries';

export const dynamic = 'force-dynamic';

export type RiceUserRole = 'farmer' | 'fpo' | 'buyer' | 'investor';
export type RiceAuthChannel = 'email' | 'phone';

export interface RiceSessionUser {
  id: string;
  email: string | null;
  phone: string | null;
  countryIso: string;
  dialCode: string;
  name: string;
  role: RiceUserRole;
  district: string;
  channel: RiceAuthChannel;
  provider: 'supabase_auth';
  issuedAt: string;
}

interface AuthProviderStatus {
  emailOtpEnabled: boolean;
  phoneSmsEnabled: boolean;
  smsProvider: string | null;
  projectRef: string;
}

const SB_ACCESS_COOKIE = 'rice_sb_access';
const SB_REFRESH_COOKIE = 'rice_sb_refresh';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeRole(raw: unknown): RiceUserRole {
  return raw === 'fpo' || raw === 'buyer' || raw === 'investor' ? raw : 'farmer';
}

function cookieOpts(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
    secure: process.env.NODE_ENV === 'production',
  };
}

async function fetchAuthProviderStatus(): Promise<AuthProviderStatus> {
  const cfg = getSupabaseConfig();
  const projectRef = cfg.url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/i)?.[1] || 'etubeaexgiirbszlngbo';
  if (!cfg.configured) {
    return { emailOtpEnabled: false, phoneSmsEnabled: false, smsProvider: null, projectRef };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/settings`, {
      headers: { apikey: cfg.anonKey },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      return { emailOtpEnabled: true, phoneSmsEnabled: false, smsProvider: null, projectRef };
    }
    const json = (await res.json()) as {
      external?: { email?: boolean; phone?: boolean };
      sms_provider?: string;
    };
    return {
      emailOtpEnabled: Boolean(json.external?.email ?? true),
      phoneSmsEnabled: Boolean(json.external?.phone ?? false),
      smsProvider: json.sms_provider || null,
      projectRef,
    };
  } catch {
    return { emailOtpEnabled: true, phoneSmsEnabled: false, smsProvider: null, projectRef };
  }
}

interface SupabaseAuthUserResponse {
  id: string;
  email?: string | null;
  phone?: string | null;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}

async function getSupabaseUserFromToken(accessToken: string): Promise<SupabaseAuthUserResponse | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.configured || !accessToken) return null;
  try {
    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    return (await res.json()) as SupabaseAuthUserResponse;
  } catch {
    return null;
  }
}

async function refreshSupabaseSession(
  refreshToken: string
): Promise<{ access_token: string; refresh_token: string; user: SupabaseAuthUserResponse } | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.configured || !refreshToken) return null;
  try {
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      user?: SupabaseAuthUserResponse;
    };
    if (!data.access_token || !data.refresh_token || !data.user) return null;
    return { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user };
  } catch {
    return null;
  }
}

async function fetchProfileRow(userId: string, accessToken: string): Promise<Record<string, unknown> | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) return null;
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/rice_user_profiles?id=eq.${encodeURIComponent(userId)}&select=*`,
      {
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<Record<string, unknown>>;
    return rows[0] || null;
  } catch {
    return null;
  }
}

function toSessionUser(sbUser: SupabaseAuthUserResponse, profile: Record<string, unknown> | null): RiceSessionUser {
  const meta = sbUser.user_metadata || {};
  const phoneVal = (profile?.phone_e164 as string | null) ?? (sbUser.phone || null);
  const emailVal = (profile?.email as string | null) ?? (sbUser.email || null);
  const channel: RiceAuthChannel = phoneVal && !emailVal ? 'phone' : ((profile?.auth_channel as RiceAuthChannel) || 'email');
  return {
    id: sbUser.id,
    email: emailVal || null,
    phone: phoneVal || null,
    countryIso: String(profile?.country_iso || meta.country_iso || 'IN'),
    dialCode: String(profile?.dial_code || meta.dial_code || '+91'),
    name: String(profile?.full_name || meta.full_name || emailVal?.split('@')[0] || phoneVal || 'RICE Partner'),
    role: sanitizeRole(profile?.role || meta.role),
    district: String(profile?.district || meta.district || 'Global Hub'),
    channel,
    provider: 'supabase_auth',
    issuedAt: String(profile?.updated_at || sbUser.created_at || new Date().toISOString()),
  };
}

export async function GET(req: NextRequest) {
  const providers = await fetchAuthProviderStatus();
  const accessToken = req.cookies.get(SB_ACCESS_COOKIE)?.value || '';
  const refreshToken = req.cookies.get(SB_REFRESH_COOKIE)?.value || '';

  let sbUser = accessToken ? await getSupabaseUserFromToken(accessToken) : null;
  let activeAccess = accessToken;
  let refreshedTokens: { access_token: string; refresh_token: string } | null = null;

  if (!sbUser && refreshToken) {
    const refreshed = await refreshSupabaseSession(refreshToken);
    if (refreshed) {
      sbUser = refreshed.user;
      activeAccess = refreshed.access_token;
      refreshedTokens = { access_token: refreshed.access_token, refresh_token: refreshed.refresh_token };
    }
  }

  if (!sbUser) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      providers,
    });
  }

  const profile = await fetchProfileRow(sbUser.id, activeAccess);
  const user = toSessionUser(sbUser, profile);
  const res = NextResponse.json({ authenticated: true, user, providers });
  if (refreshedTokens) {
    res.cookies.set(SB_ACCESS_COOKIE, refreshedTokens.access_token, cookieOpts(60 * 60 * 24));
    res.cookies.set(SB_REFRESH_COOKIE, refreshedTokens.refresh_token, cookieOpts(60 * 60 * 24 * 30));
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
      channel?: RiceAuthChannel;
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
    const channel: RiceAuthChannel = body.channel === 'phone' ? 'phone' : 'email';
    const role = sanitizeRole(body.role);
    const countryIso = String(body.countryIso || 'IN').trim().toUpperCase().slice(0, 4) || 'IN';
    const dialCode = String(body.dialCode || '+91').trim();
    const name = String(body.name || '').trim().slice(0, 64);
    const district = String(body.district || 'Global Hub').trim().slice(0, 64);

    if (action === 'update_profile') {
      const accessToken = req.cookies.get(SB_ACCESS_COOKIE)?.value || '';
      const sbUser = accessToken ? await getSupabaseUserFromToken(accessToken) : null;
      if (!sbUser) {
        return NextResponse.json({ error: 'Active Supabase session required.' }, { status: 401 });
      }
      const patchRes = await fetch(`${cfg.url}/rest/v1/rice_user_profiles?id=eq.${encodeURIComponent(sbUser.id)}`, {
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
      });
      if (!patchRes.ok) {
        return NextResponse.json({ error: 'Failed to update Supabase user profile.' }, { status: 400 });
      }
      const rows = (await patchRes.json()) as Array<Record<string, unknown>>;
      return NextResponse.json({
        authenticated: true,
        user: toSessionUser(sbUser, rows[0] || null),
      });
    }

    // Validate Email or E.164 Phone across all countries
    let targetEmail = '';
    let targetPhoneE164 = '';
    if (channel === 'email') {
      targetEmail = String(body.email || '').trim().toLowerCase();
      if (!EMAIL_REGEX.test(targetEmail)) {
        return NextResponse.json({ error: 'Enter a valid email address for Supabase Email OTP.' }, { status: 400 });
      }
    } else {
      const rawPhone = String(body.phone || '').trim();
      targetPhoneE164 = rawPhone.startsWith('+') ? `+${rawPhone.replace(/\D/g, '')}` : formatE164Phone(dialCode, rawPhone);
      if (!isValidE164(targetPhoneE164)) {
        return NextResponse.json(
          { error: `Invalid international E.164 phone number for ${countryIso} (${dialCode}). Include digits without spaces.` },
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
        headers: {
          apikey: cfg.anonKey,
          'Content-Type': 'application/json',
        },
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
              ? `Global SMS OTP (${targetPhoneE164}) is ready in schema, but Supabase Auth Phone/SMS provider (Twilio/MSG91/Vonage) is currently disabled on project etubeaexgiirbszlngbo. Switch to Email OTP above (live now) or enable Phone provider in Supabase Dashboard.`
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
            ? `Supabase Auth dispatched a verification OTP to ${targetEmail}. Check your inbox (and spam folder) and enter the 6-digit code below.`
            : `Supabase Auth dispatched an SMS OTP to ${targetPhoneE164}. Enter the 6-digit code below.`,
      });
    }

    if (action === 'verify_otp') {
      const token = String(body.otp || '').replace(/\s+/g, '');
      if (!/^\d{6,8}$/.test(token)) {
        return NextResponse.json({ error: 'Enter the 6-digit Supabase OTP code sent to your inbox or phone.' }, { status: 400 });
      }

      const verifyPayload =
        channel === 'email'
          ? { email: targetEmail, token, type: 'email' }
          : { phone: targetPhoneE164, token, type: 'sms' };

      const verifyRes = await fetch(`${cfg.url}/auth/v1/verify`, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(verifyPayload),
        signal: AbortSignal.timeout(8000),
      });

      const verifyJson = (await verifyRes.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        user?: SupabaseAuthUserResponse;
        msg?: string;
        error_description?: string;
      };

      if (!verifyRes.ok || !verifyJson.access_token || !verifyJson.refresh_token || !verifyJson.user) {
        return NextResponse.json(
          {
            error: verifyJson.msg || verifyJson.error_description || 'Invalid or expired Supabase OTP token.',
          },
          { status: 401 }
        );
      }

      // Sync profile table under user's own RLS JWT cleanly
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
        user: sessionUser,
      });
      res.cookies.set(SB_ACCESS_COOKIE, verifyJson.access_token, cookieOpts(60 * 60 * 24));
      res.cookies.set(SB_REFRESH_COOKIE, verifyJson.refresh_token, cookieOpts(60 * 60 * 24 * 30));
      return res;
    }

    return NextResponse.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Unable to process Supabase Auth request.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const cfg = getSupabaseConfig();
  const accessToken = req.cookies.get(SB_ACCESS_COOKIE)?.value || '';
  if (cfg.configured && accessToken) {
    await fetch(`${cfg.url}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      signal: AbortSignal.timeout(3000),
    }).catch(() => {});
  }
  const res = NextResponse.json({ authenticated: false, user: null });
  res.cookies.delete(SB_ACCESS_COOKIE);
  res.cookies.delete(SB_REFRESH_COOKIE);
  res.cookies.delete('rice_session');
  return res;
}
