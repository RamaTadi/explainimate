import { destroySession } from '@/lib/auth/session';
import { fail, json, route, sameOrigin } from '@/lib/http';

export const POST = route(async (req: Request) => {
  if (!sameOrigin(req)) return fail(403, 'Cross-site request blocked.');
  await destroySession();
  return json({ ok: true });
});
