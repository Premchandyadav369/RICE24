/**
 * Lightweight PostgREST / RPC client for RICE Bharat's Mumbai (ap-south-1) Supabase Postgres instance.
 * Uses only isomorphic fetch + getEnvKey (safe across Vercel Serverless and local Node without extra SDK bloat).
 */
import { getEnvKey } from '@/lib/env';

export function getSupabaseConfig() {
  const url = (getEnvKey('SUPABASE_URL') || getEnvKey('NEXT_PUBLIC_SUPABASE_URL')).replace(/\/+$/, '');
  const anonKey =
    getEnvKey('SUPABASE_ANON_KEY') ||
    getEnvKey('NEXT_PUBLIC_SUPABASE_ANON_KEY') ||
    getEnvKey('SUPABASE_PUBLISHABLE_KEY');
  const appSecret = getEnvKey('SUPABASE_APP_SECRET');
  return {
    configured: Boolean(url && anonKey),
    writeConfigured: Boolean(url && anonKey && appSecret),
    url,
    anonKey,
    appSecret,
  };
}

export async function callRiceRpc<T>(
  fnName: string,
  params: Record<string, unknown> = {},
  timeoutMs = 3500
): Promise<T | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) return null;

  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function callRiceWriteRpc<T>(
  fnName: string,
  params: Record<string, unknown> = {},
  timeoutMs = 3500
): Promise<T | null> {
  const cfg = getSupabaseConfig();
  if (!cfg.writeConfigured) return null;
  return callRiceRpc<T>(fnName, { p_secret: cfg.appSecret, ...params }, timeoutMs);
}
