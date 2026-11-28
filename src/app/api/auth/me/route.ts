import { isDbConfigured } from '@/db/client';
import { getSessionUser } from '@/lib/auth/session';
import { json, route } from '@/lib/http';

export const dynamic = 'force-dynamic';

export const GET = route(async () => {
  if (!isDbConfigured() || !process.env.SESSION_SECRET) return json({ user: null, accounts: false });
  const user = await getSessionUser();
  return json({ user: user ? { id: user.id, username: user.username } : null, accounts: true });
});
