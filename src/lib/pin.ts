/**
 * Staff PIN hashing.
 *
 * PINs are never stored in clear text — only a SHA-256 hash of `salt:pin` with a
 * per-staff random salt. This keeps casual readers of the database from seeing
 * PINs. Note: a 4-digit PIN has only 10k combinations, so this is a lightweight
 * staff selector, not strong authentication (see `firestore.rules`).
 *
 * Uses Web Crypto, available both in the browser and in Node ≥ 20.
 */

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSalt(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(digest);
}

/** Constant-time-ish comparison to avoid trivial timing leaks. */
export async function verifyPin(
  pin: string,
  salt: string,
  expectedHash: string,
): Promise<boolean> {
  const actual = await hashPin(pin, salt);
  if (actual.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i += 1) {
    diff |= actual.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}
