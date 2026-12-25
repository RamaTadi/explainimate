import { setPassword, useRecoveryCode } from '@/lib/auth/accounts';
import { hit } from '@/lib/auth/rate-limit';
import { createSession, destroyAllSessions } from '@/lib/auth/session';
import { recoverSchema } from '@/lib/auth/validation';
import { clientIp, fail, json, parseBody, route, sameOrigin } from '@/lib/http';

export const POST = route(async (req: Request) => {
  if (!sameOrigin(req)) return fail(403, 'Cross-site request blocked.');
  const body = await parseBody(req, recoverSchema);
  if (!body.ok) return body.res;
  const ip = clientIp(req);
  const rl = await Promise.all([hit(`recover:ip:${ip}`, 10, 3600), hit(`recover:user:${body.data.username}`, 10, 3600)]);
  if (rl.some((r) => !r.ok)) return fail(429, 'Too many recovery attempts. Try again later.');
  const res = await useRecoveryCode(body.data.username, body.data.recoveryCode);
  if (!res) return fail(401, 'That username and recovery code do not match.');
  await setPassword(res.userId, body.data.newPassword);
  await destroyAllSessions(res.userId);
  await createSession(res.userId, req.headers.get('user-agent'));
  return json({ user: { id: res.userId, username: body.data.username }, recoveryCode: res.newCode });
});
