import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.linked-list-insert-delete',
  title: 'Insert and delete nodes (pointer rewiring)',
  assumes: 'Python 3; a singly linked list of nodes with value and next',
  chapters: [{ slug: 'redraw-the-arrows', title: 'Redraw the arrows', load: () => import('./chapters/01-redraw-the-arrows') }],
});
