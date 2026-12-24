import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.last-value-frame',
  title: "Find the monthly open, close and return of a stock",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find the monthly open, close and return of a stock", load: () => import('./chapters/01-walkthrough') }],
});
