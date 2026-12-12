import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.sliding-window-fixed',
  title: 'Fixed-size sliding window',
  assumes: 'array traversal with indices; Python lists, sum() and loops',
  chapters: [{ slug: 'add-one-drop-one', title: 'Add one, drop one', load: () => import('./chapters/01-add-one-drop-one') }],
});
