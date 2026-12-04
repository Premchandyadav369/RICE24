/**
 * Safely reads an environment variable and strips accidental surrounding quotes or whitespace
 * (common when pasting values like "gsk_..." directly into Vercel Dashboard UI).
 */
export function getEnvKey(name: string): string {
  const raw = process.env[name];
  if (!raw) return '';
  return raw.trim().replace(/^["']+|["']+$/g, '').trim();
}
