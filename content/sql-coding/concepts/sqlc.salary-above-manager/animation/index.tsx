import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.salary-above-manager',
  title: "Find employees who earn more than their manager",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'pair-and-compare', title: "Find employees who earn more than their manager", load: () => import('./chapters/01-pair-and-compare') }],
});
