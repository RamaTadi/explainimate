import { requireUser } from '@/lib/auth/guard';
import { fail, json, parseBody, route } from '@/lib/http';
import { getLesson, lessonSchema, upsertLessons } from '@/lib/progress/server';

export const dynamic = 'force-dynamic';
export const GET = route(async (req: Request) => {
  const g = await requireUser(req);
  if ('res' in g) return g.res;
  const itemId = new URL(req.url).searchParams.get('itemId');
  if (!itemId) return fail(400, 'itemId required');
  return json({ position: await getLesson(g.user.id, itemId) });
});
export const PUT = route(async (req: Request) => {
  const g = await requireUser(req, { mutation: true });
  if ('res' in g) return g.res;
  const body = await parseBody(req, lessonSchema.omit({ updatedAt: true }));
  if (!body.ok) return body.res;
  await upsertLessons(g.user.id, [{ ...body.data, updatedAt: new Date().toISOString() }]);
  return json({ ok: true });
});
