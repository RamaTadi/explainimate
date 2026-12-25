import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.analyzing-loops',
  title: 'Reading complexity off loops and nested loops',
  assumes: 'Big-O and the common growth rates; Python for loops',
  chapters: [{ slug: 'count-the-body', title: 'Count how often the body runs', load: () => import('./chapters/01-count-the-body') }],
});
