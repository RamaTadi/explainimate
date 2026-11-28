import { checkPassword } from '@/lib/auth/accounts';
import { hit, reset } from '@/lib/auth/rate-limit';
import { createSession, pruneExpiredSessions } from '@/lib/auth/session';
import { loginSchema } from '@/lib/auth/validation';
import { clientIp, fail, json, parseBody, route, sameOrigin } from '@/lib/http';

// Limits: 8 attempts per username+IP per 15 min; 40 per IP per 15 min; 50 per username per hour.
export const POST = route(async (req: Request) => {
  if (!sameOrigin(req)) return fail(403, 'Cross-site request blocked.');
  const body = await parseBody(req, loginSchema);
  if (!body.ok) return body.res;
  const { username, password } = body.data;
  const ip = clientIp(req);
  const checks = await Promise.all([hit(`login:pair:${username}:${ip}`, 8, 900), hit(`login:ip:${ip}`, 40, 900), hit(`login:user:${username}`, 50, 3600)]);
  const blocked = checks.find((c) => !c.ok);
  if (blocked) return fail(429, `Too many sign-in attempts. Try again in ${Math.ceil(blocked.retryAfter / 60)} min.`, { retryAfter: blocked.retryAfter });
  const userId = await checkPassword(username, password);
  if (!userId) return fail(401, 'Wrong username or password.');
  await reset(`login:pair:${username}:${ip}`);
  await createSession(userId, req.headers.get('user-agent'));
  if (Math.random() < 0.05) await pruneExpiredSessions();
  return json({ user: { id: userId, username } });
});
