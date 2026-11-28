import { z } from 'zod';
import { requireUser } from '@/lib/auth/guard';
import { json, parseBody, route } from '@/lib/http';
import { cardSchema, insertReviews, lessonSchema, reviewSchema, upsertLessons, upsertNewerCards } from '@/lib/progress/server';

// Clients send large exports in chunks (Vercel limits request bodies to ~4.5 MB).
const schema = z.object({
  format: z.literal('explainimate-progress'),
  version: z.literal(1),
  cards: z.array(cardSchema).max(20000).default([]),
  reviews: z.array(reviewSchema).max(5000).default([]),
  lessons: z.array(lessonSchema).max(20000).default([]),
});

export const POST = route(async (req: Request) => {
  const g = await requireUser(req, { mutation: true });
  if ('res' in g) return g.res;
  const body = await parseBody(req, schema, 4_000_000);
  if (!body.ok) return body.res;
  const [cardsWritten, reviewsWritten, lessonsWritten] = [await upsertNewerCards(g.user.id, body.data.cards), await insertReviews(g.user.id, body.data.reviews), await upsertLessons(g.user.id, body.data.lessons)];
  return json({ cardsWritten, reviewsWritten, lessonsWritten });
});
