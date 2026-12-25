import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.second-purchase-within-7-days',
  title: "Find users who bought again within 7 days of their first purchase",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'first-and-second-day', title: "Find users who bought again within 7 days of their first purchase", load: () => import('./chapters/01-first-and-second-day') }],
});
