import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.count-per-dept',
  title: "Headcount and average salary per department, including empty ones",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'left-join-count', title: "Headcount and average salary per department, including empty ones", load: () => import('./chapters/01-left-join-count') }],
});
