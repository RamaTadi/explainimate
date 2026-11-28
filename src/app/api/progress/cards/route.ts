import { requireUser } from '@/lib/auth/guard';
import { json, route } from '@/lib/http';
import { listCards } from '@/lib/progress/server';

export const dynamic = 'force-dynamic';
export const GET = route(async (req: Request) => {
  const g = await requireUser(req);
  if ('res' in g) return g.res;
  return json({ cards: await listCards(g.user.id) });
});
