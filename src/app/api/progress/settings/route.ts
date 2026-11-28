import { requireUser } from '@/lib/auth/guard';
import { json, parseBody, route } from '@/lib/http';
import { getSettings, saveSettings, settingsSchema } from '@/lib/progress/server';

export const dynamic = 'force-dynamic';
export const GET = route(async (req: Request) => {
  const g = await requireUser(req);
  if ('res' in g) return g.res;
  return json({ settings: await getSettings(g.user.id) });
});
export const PUT = route(async (req: Request) => {
  const g = await requireUser(req, { mutation: true });
  if ('res' in g) return g.res;
  const body = await parseBody(req, settingsSchema.partial());
  if (!body.ok) return body.res;
  const next = { ...(await getSettings(g.user.id)), ...body.data };
  return json({ settings: await saveSettings(g.user.id, next) });
});
