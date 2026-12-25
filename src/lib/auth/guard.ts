import 'server-only';
import { getSessionUser, type SessionUser } from './session';
import { fail, sameOrigin } from '@/lib/http';

/** For authenticated API routes. Mutations also require a same-origin request. */
export async function requireUser(req: Request, opts: { mutation?: boolean } = {}): Promise<{ user: SessionUser } | { res: Response }> {
  if (opts.mutation && !sameOrigin(req)) return { res: fail(403, 'Cross-site request blocked.') };
  const user = await getSessionUser();
  if (!user) return { res: fail(401, 'Not signed in.') };
  return { user };
}
