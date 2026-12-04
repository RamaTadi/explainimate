import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.sorting',
  title: 'sorted(), list.sort() and key=',
  assumes: 'Python 3',
  chapters: [{ slug: 'new-list-or-same-list', title: 'A new list or the same list', load: () => import('./chapters/01-new-list-or-same-list') }],
});
