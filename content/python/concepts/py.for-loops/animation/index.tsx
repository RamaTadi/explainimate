import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.for-loops',
  title: "for loops and range()",
  assumes: 'Python 3',
  chapters: [{ slug: 'one-lap-per-item', title: "One lap per item", load: () => import('./chapters/01-one-lap-per-item') }],
});
