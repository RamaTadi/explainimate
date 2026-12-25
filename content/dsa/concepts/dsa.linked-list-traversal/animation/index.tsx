import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.linked-list-traversal',
  title: 'Traversing and searching a linked list',
  assumes: 'Python 3; what a singly linked list is',
  chapters: [{ slug: 'walk-the-list', title: 'Walk the list', load: () => import('./chapters/01-walk-the-list') }],
});
