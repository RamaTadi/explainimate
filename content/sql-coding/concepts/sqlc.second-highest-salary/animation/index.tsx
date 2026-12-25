import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.second-highest-salary',
  title: "Find the second-highest salary",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'skip-the-top', title: "Remove repeats, sort, skip one", load: () => import('./chapters/01-skip-the-top') }],
});
