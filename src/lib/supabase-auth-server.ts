/**
 * Shared server-side Supabase Auth + AES-256-GCM encrypted session cookie helpers.
 */
import { NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase-rice';
import { sealJsonAesGcm, unsealJsonAesGcm } from '@/lib/crypto-seal';

export type RiceUserRole = 'farmer' | 'fpo' | 'buyer' | 'investor';
export type RiceAuthChannel = 'email' | 'phone' | 'oauth';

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
  provider: string;
  encryption: 'AES-256-GCM+HKDF-SHA256';
  issuedAt: string;
}

export interface AuthProviderStatus {
  emailOtpEnabled: boolean;
  phoneSmsEnabled: boolean;
  smsProvider: string | null;
  oauth: {
    google: boolean;
    github: boolean;
  };
  encryption: 'AES-256-GCM+HKDF-SHA256';
  projectRef: string;
}

export interface SupabaseAuthUserResponse {
  id: string;
  email?: string | null;
  phone?: string | null;
  created_at?: string;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}

export const SB_ACCESS_COOKIE = 'rice_sb_access';
export const SB_REFRESH_COOKIE = 'rice_sb_refresh';
export const SB_PKCE_COOKIE = 'rice_oauth_pkce';

export function sanitizeRole(raw: unknown): RiceUserRole {
  return raw === 'fpo' || raw === 'buyer' || raw === 'investor' ? raw : 'farmer';
}

export function cookieOpts(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
    secure: process.env.NODE_ENV === 'production',
  };
}

export function sealTokenCookie(token: string): string {
  return sealJsonAesGcm({ t: token, iat: Date.now() });
}

export function unsealTokenCookie(raw: string | undefined): string {
  if (!raw) return '';
  const sealed = unsealJsonAesGcm<{ t?: string }>(raw);
  return typeof sealed?.t === 'string' ? sealed.t : '';
}

export function setEncryptedAuthCookies(
  res: NextResponse,
  accessToken: string,
  refreshToken: string
) {
  res.cookies.set(SB_ACCESS_COOKIE, sealTokenCookie(accessToken), cookieOpts(60 * 60 * 24));
  res.cookies.set(SB_REFRESH_COOKIE, sealTokenCookie(refreshToken), cookieOpts(60 * 60 * 24 * 30));
}

export async function fetchAuthProviderStatus(): Promise<AuthProviderStatus> {
  const cfg = getSupabaseConfig();
  const projectRef = cfg.url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/i)?.[1] || 'etubeaexgiirbszlngbo';
  if (!cfg.configured) {
    return {
      emailOtpEnabled: false,
      phoneSmsEnabled: false,
      smsProvider: null,
      oauth: { google: false, github: false },
      encryption: 'AES-256-GCM+HKDF-SHA256',
      projectRef,
    };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/settings`, {
      headers: { apikey: cfg.anonKey },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      return {
        emailOtpEnabled: true,
        phoneSmsEnabled: false,
        smsProvider: null,
        oauth: { google: false, github: false },
        encryption: 'AES-256-GCM+HKDF-SHA256',
        projectRef,
      };
    }
    const json = (await res.json()) as {
      external?: { email?: boolean; phone?: boolean; google?: boolean; github?: boolean };
      sms_provider?: string;
    };
    return {
      emailOtpEnabled: Boolean(json.external?.email ?? true),
      phoneSmsEnabled: Boolean(json.external?.phone ?? false),
      smsProvider: json.sms_provider || null,
      oauth: {
        google: Boolean(json.external?.google ?? false),
        github: Boolean(json.external?.github ?? false),
      },
      encryption: 'AES-256-GCM+HKDF-SHA256',
      projectRef,
    };
  } catch {
    return {
      emailOtpEnabled: true,
      phoneSmsEnabled: false,
      smsProvider: null,
      oauth: { google: false, github: false },
      encryption: 'AES-256-GCM+HKDF-SHA256',
      projectRef,
    };
  }
}

export async function getSupabaseUserFromToken(accessToken: string): Promise<SupabaseAuthUserResponse | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.configured || !accessToken) return null;
  try {
    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      headers: { apikey: cfg.anonKey, Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    return (await res.json()) as SupabaseAuthUserResponse;
  } catch {
    return null;
  }
}

export async function refreshSupabaseSession(
  refreshToken: string
): Promise<{ access_token: string; refresh_token: string; user: SupabaseAuthUserResponse } | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.configured || !refreshToken) return null;
  try {
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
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

export async function fetchProfileRow(
  userId: string,
  accessToken: string
): Promise<Record<string, unknown> | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) return null;
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/rice_user_profiles?id=eq.${encodeURIComponent(userId)}&select=*`,
      {
        headers: { apikey: cfg.anonKey, Authorization: `Bearer ${accessToken}` },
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

export function toSessionUser(
  sbUser: SupabaseAuthUserResponse,
  profile: Record<string, unknown> | null
): RiceSessionUser {
  const meta = sbUser.user_metadata || {};
  const appMeta = sbUser.app_metadata || {};
  const phoneVal = (profile?.phone_e164 as string | null) ?? (sbUser.phone || null);
  const emailVal = (profile?.email as string | null) ?? (sbUser.email || null);
  const rawProvider = String(profile?.oauth_provider || appMeta.provider || 'supabase_auth');
  const channel: RiceAuthChannel =
    rawProvider === 'google' || rawProvider === 'github'
      ? 'oauth'
      : phoneVal && !emailVal
      ? 'phone'
      : ((profile?.auth_channel as RiceAuthChannel) || 'email');

  return {
    id: sbUser.id,
    email: emailVal || null,
    phone: phoneVal || null,
    countryIso: String(profile?.country_iso || meta.country_iso || 'IN'),
    dialCode: String(profile?.dial_code || meta.dial_code || '+91'),
    name: String(
      profile?.full_name ||
        meta.full_name ||
        meta.name ||
        emailVal?.split('@')[0] ||
        phoneVal ||
        'RICE Partner'
    ),
    role: sanitizeRole(profile?.role || meta.role),
    district: String(profile?.district || meta.district || 'Global Hub'),
    channel,
    provider: rawProvider,
    encryption: 'AES-256-GCM+HKDF-SHA256',
    issuedAt: String(profile?.updated_at || sbUser.created_at || new Date().toISOString()),
  };
}
