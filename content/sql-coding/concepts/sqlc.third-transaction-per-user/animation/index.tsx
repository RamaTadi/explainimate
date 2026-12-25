import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.third-transaction-per-user',
  title: "Find each user's third transaction",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'number-then-pick', title: "Number the rows per user, then pick 3", load: () => import('./chapters/01-number-then-pick') }],
});
