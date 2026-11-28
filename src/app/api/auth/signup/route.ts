import { createAccount } from '@/lib/auth/accounts';
import { hit } from '@/lib/auth/rate-limit';
import { createSession } from '@/lib/auth/session';
import { signupSchema } from '@/lib/auth/validation';
import { clientIp, fail, json, parseBody, route, sameOrigin } from '@/lib/http';

export const POST = route(async (req: Request) => {
  if (!sameOrigin(req)) return fail(403, 'Cross-site request blocked.');
  const ip = clientIp(req);
  const rl = await hit(`signup:ip:${ip}`, 5, 3600);
  if (!rl.ok) return fail(429, 'Too many accounts created from this network. Try again later.', { retryAfter: rl.retryAfter });
  const body = await parseBody(req, signupSchema);
  if (!body.ok) return body.res;
  const res = await createAccount(body.data.username, body.data.password);
  if ('taken' in res) return fail(409, 'That username is taken.');
  await createSession(res.userId, req.headers.get('user-agent'));
  return json({ user: { id: res.userId, username: body.data.username }, recoveryCode: res.recoveryCode }, 201);
});
