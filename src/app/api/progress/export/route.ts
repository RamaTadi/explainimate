import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { reviewLog } from '@/db/schema';
import { requireUser } from '@/lib/auth/guard';
import { json, route } from '@/lib/http';
import { getLessons, getSettings, listCards } from '@/lib/progress/server';
import type { ProgressExport } from '@/lib/progress/types';
import type { CardRecord, RatingValue } from '@/lib/srs/scheduler';

export const dynamic = 'force-dynamic';
export const GET = route(async (req: Request) => {
  const g = await requireUser(req);
  if ('res' in g) return g.res;
  const uid = g.user.id;
  const logs = await getDb().select().from(reviewLog).where(eq(reviewLog.userId, uid)).orderBy(desc(reviewLog.reviewedAt));
  const data: ProgressExport = {
    format: 'explainimate-progress',
    version: 1,
    exportedAt: new Date().toISOString(),
    source: 'account',
    cards: await listCards(uid),
    reviews: logs.map((l) => ({ id: l.id, itemId: l.itemId, section: l.section as CardRecord['section'], rating: l.rating as RatingValue, reviewedAt: l.reviewedAt.toISOString(), prior: (l.priorState as CardRecord | null) ?? null, contentVersion: l.contentVersion })),
    settings: await getSettings(uid),
    lessons: await getLessons(uid),
  };
  return json(data, 200, { 'content-disposition': `attachment; filename="explainimate-progress-${new Date().toISOString().slice(0, 10)}.json"` });
});
