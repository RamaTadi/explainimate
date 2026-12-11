import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.big-o-analysis',
  title: 'Big-O: counting steps as input grows',
  assumes: 'basic loops; Python-style code',
  chapters: [{ slug: 'count-the-steps', title: 'Count the steps, keep the shape', load: () => import('./chapters/01-count-the-steps') }],
});
