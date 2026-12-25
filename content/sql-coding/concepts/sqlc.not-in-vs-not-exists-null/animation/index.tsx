import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.not-in-vs-not-exists-null',
  title: "Customers without orders: why NOT IN returns nothing",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'null-in-the-list', title: "One NULL empties the result", load: () => import('./chapters/01-null-in-the-list') }],
});
