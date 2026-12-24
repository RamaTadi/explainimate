import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.latest-salary-change',
  title: "Current salary and last raise from a salary history",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'lag-then-latest', title: "Current salary and last raise from a salary history", load: () => import('./chapters/01-lag-then-latest') }],
});
