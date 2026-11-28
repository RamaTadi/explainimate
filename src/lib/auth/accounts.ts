import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { credentials, userSettings, users } from '@/db/schema';
import { hashSecret, newRecoveryCode, normalizeRecoveryCode, verifyDummy, verifySecret } from './password';

export async function findUser(username: string) {
  const rows = await getDb().select().from(users).where(eq(users.username, username)).limit(1);
  return rows[0] ?? null;
}

async function credential(userId: string, type: 'password' | 'recovery_code') {
  const rows = await getDb()
    .select()
    .from(credentials)
    .where(and(eq(credentials.userId, userId), eq(credentials.type, type)))
    .limit(1);
  return rows[0] ?? null;
}

/** Creates user + password credential + one-time recovery code. Returns the plaintext code ONCE. */
export async function createAccount(username: string, password: string): Promise<{ userId: string; recoveryCode: string } | { taken: true }> {
  const [pwHash, code] = [await hashSecret(password), newRecoveryCode()];
  const codeHash = await hashSecret(normalizeRecoveryCode(code));
  try {
    const userId = await getDb().transaction(async (tx) => {
      const [u] = await tx.insert(users).values({ username }).returning({ id: users.id });
      await tx.insert(credentials).values([
        { userId: u!.id, type: 'password', secretHash: pwHash },
        { userId: u!.id, type: 'recovery_code', secretHash: codeHash },
      ]);
      await tx.insert(userSettings).values({ userId: u!.id });
      return u!.id;
    });
    return { userId, recoveryCode: code };
  } catch (e) {
    const err = e as { code?: string; cause?: { code?: string } };
    if (err.code === '23505' || err.cause?.code === '23505') return { taken: true };
    throw e;
  }
}

export async function checkPassword(username: string, password: string): Promise<string | null> {
  const user = await findUser(username);
  if (!user) return verifyDummy(password).then(() => null);
  const cred = await credential(user.id, 'password');
  if (!cred?.secretHash || !(await verifySecret(cred.secretHash, password))) return null;
  await getDb().update(credentials).set({ lastUsedAt: new Date() }).where(eq(credentials.id, cred.id));
  return user.id;
}

export async function setPassword(userId: string, password: string) {
  const h = await hashSecret(password);
  const existing = await credential(userId, 'password');
  if (existing) await getDb().update(credentials).set({ secretHash: h, lastUsedAt: null }).where(eq(credentials.id, existing.id));
  else await getDb().insert(credentials).values({ userId, type: 'password', secretHash: h });
}

/** Verifies and CONSUMES the recovery code; issues a fresh one. */
export async function useRecoveryCode(username: string, code: string): Promise<{ userId: string; newCode: string } | null> {
  const user = await findUser(username);
  if (!user) return verifyDummy(code).then(() => null);
  const cred = await credential(user.id, 'recovery_code');
  if (!cred?.secretHash || !(await verifySecret(cred.secretHash, normalizeRecoveryCode(code)))) return null;
  const newCode = newRecoveryCode();
  await getDb()
    .update(credentials)
    .set({ secretHash: await hashSecret(normalizeRecoveryCode(newCode)), lastUsedAt: new Date(), createdAt: new Date() })
    .where(eq(credentials.id, cred.id));
  return { userId: user.id, newCode };
}

export async function regenerateRecoveryCode(userId: string): Promise<string> {
  const code = newRecoveryCode();
  const h = await hashSecret(normalizeRecoveryCode(code));
  const existing = await credential(userId, 'recovery_code');
  if (existing) await getDb().update(credentials).set({ secretHash: h, createdAt: new Date() }).where(eq(credentials.id, existing.id));
  else await getDb().insert(credentials).values({ userId, type: 'recovery_code', secretHash: h });
  return code;
}
