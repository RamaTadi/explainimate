import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { and, eq, gt, lt } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { sessions, users } from '@/db/schema';

const SESSION_DAYS = 30;
const RENEW_WHEN_DAYS_LEFT = 15;
const isProd = process.env.NODE_ENV === 'production';
/** `__Host-` prefix: Secure, Path=/, no Domain — the strictest cookie scoping browsers offer. */
export const COOKIE = isProd ? '__Host-xm_session' : 'xm_session';

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('SESSION_SECRET is not configured');
  return s;
}
const sign = (token: string) => createHmac('sha256', secret()).update(token).digest('base64url');
const sessionIdOf = (token: string) => createHash('sha256').update(token).digest('hex');

function verifyCookie(value: string | undefined): string | null {
  if (!value) return null;
  const dot = value.lastIndexOf('.');
  if (dot < 1) return null;
  const token = value.slice(0, dot);
  const sig = Buffer.from(value.slice(dot + 1));
  const expected = Buffer.from(sign(token));
  if (sig.length !== expected.length || !timingSafeEqual(sig, expected)) return null;
  return token;
}

async function setCookie(token: string, expires: Date) {
  (await cookies()).set(COOKIE, `${token}.${sign(token)}`, { httpOnly: true, secure: isProd, sameSite: 'lax', path: '/', expires });
}

export async function createSession(userId: string, userAgent: string | null) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await getDb().insert(sessions).values({ id: sessionIdOf(token), userId, expiresAt, userAgent: userAgent?.slice(0, 300) ?? null });
  await setCookie(token, expiresAt);
}

export interface SessionUser {
  id: string;
  username: string;
  sessionId: string;
}

/** Resolve the signed-in user from the session cookie (sliding expiry). */
export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = verifyCookie(jar.get(COOKIE)?.value);
  if (!token) return null;
  const db = getDb();
  const sid = sessionIdOf(token);
  const rows = await db
    .select({ id: users.id, username: users.username, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, sid), gt(sessions.expiresAt, new Date())))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt.getTime() - Date.now() < RENEW_WHEN_DAYS_LEFT * 86_400_000) {
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
    await db.update(sessions).set({ expiresAt, lastSeenAt: new Date() }).where(eq(sessions.id, sid));
    try {
      await setCookie(token, expiresAt);
    } catch {
      /* cookies are read-only in some render contexts */
    }
  }
  return { id: row.id, username: row.username, sessionId: sid };
}

export async function destroySession() {
  const jar = await cookies();
  const token = verifyCookie(jar.get(COOKIE)?.value);
  if (token) await getDb().delete(sessions).where(eq(sessions.id, sessionIdOf(token)));
  jar.delete(COOKIE);
}

export async function destroyAllSessions(userId: string) {
  await getDb().delete(sessions).where(eq(sessions.userId, userId));
}

/** Opportunistic cleanup; cheap thanks to the expires index. */
export async function pruneExpiredSessions() {
  await getDb().delete(sessions).where(lt(sessions.expiresAt, new Date()));
}
