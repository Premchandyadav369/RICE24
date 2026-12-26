/**
 * Server-side authenticated encryption (`AES-256-GCM` with `HKDF-SHA256` key derivation),
 * SHA-256 PII identity hashing, and PKCE S256 OAuth challenge helpers.
 */
import crypto from 'crypto';

const HKDF_SALT = Buffer.from('rice-bharat-auth-cookie-salt-v1', 'utf8');
const HKDF_INFO = Buffer.from('aes-256-gcm-session-seal-v1', 'utf8');
const TOKEN_PREFIX = 'v1.';

function getRootMasterSecret(): string {
  return (
    process.env.RICE_AUTH_SECRET ||
    process.env.SUPABASE_APP_SECRET ||
    process.env.RICE_FOUNDER_PASSKEY ||
    'rice-bharat-ephemeral-dev-key-rotate-in-prod-2026'
  );
}

function deriveAes256Key(): Buffer {
  const derived = crypto.hkdfSync('sha256', Buffer.from(getRootMasterSecret(), 'utf8'), HKDF_SALT, HKDF_INFO, 32);
  return Buffer.from(derived);
}

/**
 * Encrypts a JSON-serializable payload with AES-256-GCM (random 96-bit IV + 128-bit auth tag).
 * Output format: `v1.<iv_b64url>.<tag_b64url>.<ciphertext_b64url>`
 */
export function sealJsonAesGcm(payload: unknown): string {
  const key = deriveAes256Key();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${TOKEN_PREFIX}${iv.toString('base64url')}.${authTag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

/**
 * Decrypts and verifies authenticity of an AES-256-GCM sealed payload.
 * Returns null cleanly if tampered, expired, or invalid.
 */
export function unsealJsonAesGcm<T>(sealed: string | undefined | null): T | null {
  if (!sealed || !sealed.startsWith(TOKEN_PREFIX)) return null;
  const parts = sealed.slice(TOKEN_PREFIX.length).split('.');
  if (parts.length !== 3) return null;
  const [ivB64, tagB64, cipherB64] = parts;
  if (!ivB64 || !tagB64 || !cipherB64) return null;

  try {
    const key = deriveAes256Key();
    const iv = Buffer.from(ivB64, 'base64url');
    const authTag = Buffer.from(tagB64, 'base64url');
    const ciphertext = Buffer.from(cipherB64, 'base64url');
    if (iv.length !== 12 || authTag.length !== 16) return null;

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return JSON.parse(decrypted.toString('utf8')) as T;
  } catch {
    return null;
  }
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value.trim().toLowerCase(), 'utf8').digest('hex');
}

export function createPkcePair(): { verifier: string; challenge: string } {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier, 'ascii').digest('base64url');
  return { verifier, challenge };
}
