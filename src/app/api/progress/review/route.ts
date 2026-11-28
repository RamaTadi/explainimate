import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { cardState, reviewLog } from '@/db/schema';
import { requireUser } from '@/lib/auth/guard';
import { getItem } from '@/lib/content/server';
import { fail, json, parseBody, route } from '@/lib/http';
import { cardToRow, rowToCard } from '@/lib/progress/server';
import { applyReview } from '@/lib/srs/scheduler';

const schema = z.object({
  itemId: z.string().min(1).max(200),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
});

/** The server is authoritative: it recomputes FSRS from the stored card. */
export const POST = route(async (req: Request) => {
  const g = await requireUser(req, { mutation: true });
  if ('res' in g) return g.res;
  const body = await parseBody(req, schema);
  if (!body.ok) return body.res;
  const item = getItem(body.data.itemId);
  if (!item) return fail(404, 'Unknown item.');
  const userId = g.user.id;
  const card = await getDb().transaction(async (tx) => {
    const rows = await tx
      .select()
      .from(cardState)
      .where(and(eq(cardState.userId, userId), eq(cardState.itemId, item.id)))
      .for('update');
    const prev = rows[0] ? rowToCard(rows[0]) : null;
    const { card, log } = applyReview(prev, { itemId: item.id, section: item.section, rating: body.data.rating, now: new Date(), contentVersion: item.contentVersion, logId: randomUUID() });
    const row = cardToRow(userId, card);
    await tx.insert(cardState).values(row).onConflictDoUpdate({ target: [cardState.userId, cardState.itemId], set: row });
    await tx.insert(reviewLog).values({ id: log.id, userId, itemId: log.itemId, section: log.section, rating: log.rating, reviewedAt: new Date(log.reviewedAt), priorState: log.prior, contentVersion: log.contentVersion });
    return card;
  });
  return json({ card });
});
