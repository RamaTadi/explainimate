import { checkPassword, regenerateRecoveryCode, setPassword } from '@/lib/auth/accounts';
import { requireUser } from '@/lib/auth/guard';
import { hit } from '@/lib/auth/rate-limit';
import { createSession, destroyAllSessions } from '@/lib/auth/session';
import { changePasswordSchema } from '@/lib/auth/validation';
import { fail, json, parseBody, route } from '@/lib/http';
import { z } from 'zod';

/** Change password (signs out other devices). */
export const POST = route(async (req: Request) => {
  const g = await requireUser(req, { mutation: true });
  if ('res' in g) return g.res;
  const body = await parseBody(req, changePasswordSchema);
  if (!body.ok) return body.res;
  const rl = await hit(`pwchange:${g.user.id}`, 10, 3600);
  if (!rl.ok) return fail(429, 'Too many attempts. Try again later.');
  if (!(await checkPassword(g.user.username, body.data.currentPassword))) return fail(401, 'Current password is wrong.');
  await setPassword(g.user.id, body.data.newPassword);
  await destroyAllSessions(g.user.id);
  await createSession(g.user.id, req.headers.get('user-agent'));
  return json({ ok: true });
});

/** Generate a new recovery code (invalidates the old one). Requires the password. */
export const PUT = route(async (req: Request) => {
  const g = await requireUser(req, { mutation: true });
  if ('res' in g) return g.res;
  const body = await parseBody(req, z.object({ currentPassword: z.string().min(1).max(256) }));
  if (!body.ok) return body.res;
  if (!(await checkPassword(g.user.username, body.data.currentPassword))) return fail(401, 'Password is wrong.');
  return json({ recoveryCode: await regenerateRecoveryCode(g.user.id) });
});
