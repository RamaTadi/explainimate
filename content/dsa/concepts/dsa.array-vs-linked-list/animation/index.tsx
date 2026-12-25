import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.array-vs-linked-list',
  title: 'Array vs linked list trade-offs',
  assumes: 'Python 3; what arrays and singly linked lists are',
  chapters: [{ slug: 'insert-and-access', title: 'Insert and access', load: () => import('./chapters/01-insert-and-access') }],
});
