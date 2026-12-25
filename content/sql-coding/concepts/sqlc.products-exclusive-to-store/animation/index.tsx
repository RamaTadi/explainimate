import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.products-exclusive-to-store',
  title: "Find products sold only at one store, matching name and price",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find products sold only at one store, matching name and price", load: () => import('./chapters/01-walkthrough') }],
});
