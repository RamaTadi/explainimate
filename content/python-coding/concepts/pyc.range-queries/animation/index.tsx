import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.range-queries',
  title: "Answer many range-sum queries on a list",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-pass-then-subtract', title: "Answer many range-sum queries on a list", load: () => import('./chapters/01-one-pass-then-subtract') }],
});
