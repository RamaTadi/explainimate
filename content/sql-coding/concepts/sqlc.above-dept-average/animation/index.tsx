import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.above-dept-average',
  title: "Find employees who earn more than their department average",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'one-average-per-row', title: "Find employees who earn more than their department average", load: () => import('./chapters/01-one-average-per-row') }],
});
