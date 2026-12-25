import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.advertiser-status',
  title: "Update advertiser status from today's payments",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'join-then-label', title: "Update advertiser status from today's payments", load: () => import('./chapters/01-join-then-label') }],
});
