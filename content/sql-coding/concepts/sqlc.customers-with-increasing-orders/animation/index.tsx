import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.customers-with-increasing-orders',
  title: "Find customers whose every order was bigger than the last",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'smallest-step', title: "Find customers whose every order was bigger than the last", load: () => import('./chapters/01-smallest-step') }],
});
