import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.students-above-class-median',
  title: "Students who score above their class median",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'median-then-compare', title: "Students who score above their class median", load: () => import('./chapters/01-median-then-compare') }],
});
