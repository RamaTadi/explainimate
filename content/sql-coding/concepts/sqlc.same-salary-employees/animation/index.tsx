import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.same-salary-employees',
  title: "List employees who share a salary with someone else",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'count-beside-row', title: "List employees who share a salary with someone else", load: () => import('./chapters/01-count-beside-row') }],
});
