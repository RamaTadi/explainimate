import 'server-only';
import { hash, verify } from '@node-rs/argon2';
import { randomBytes } from 'node:crypto';

// argon2id with OWASP-recommended minimums (m = 19 MiB, t = 2, p = 1).
const OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1, outputLen: 32 } as const;

export const hashSecret = (s: string) => hash(s, OPTS);
export async function verifySecret(hashStr: string, s: string): Promise<boolean> {
  try {
    return await verify(hashStr, s);
  } catch {
    return false;
  }
}

let dummy: Promise<string> | null = null;
/** Burn the same time as a real verification when the user does not exist. */
export async function verifyDummy(s: string) {
  dummy ??= hashSecret('not-a-real-password-' + randomBytes(8).toString('hex'));
  await verifySecret(await dummy, s);
  return false;
}

// Crockford-style alphabet without look-alikes (no 0/O, 1/I/L).
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/** One-time recovery code, e.g. "K7QX-M2PA-9VTR-HC4W-ZB8N" (~123 bits). */
export function newRecoveryCode(): string {
  const bytes = randomBytes(25);
  const chars = [...bytes].map((b) => ALPHA[b % ALPHA.length]).join('');
  return chars.match(/.{5}/g)!.join('-');
}
export const normalizeRecoveryCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
