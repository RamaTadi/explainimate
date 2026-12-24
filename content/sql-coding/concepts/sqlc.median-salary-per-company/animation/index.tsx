import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.median-salary-per-company',
  title: "Median salary per company without a median function",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'find-the-middle', title: "Median salary per company without a median function", load: () => import('./chapters/01-find-the-middle') }],
});
