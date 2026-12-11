import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.fast-slow-pointers',
  title: 'Fast and slow pointers: middle and cycle',
  assumes: 'Python 3; a singly linked list of nodes with value and next',
  chapters: [{ slug: 'tortoise-and-hare', title: 'The tortoise and the hare', load: () => import('./chapters/01-tortoise-and-hare') }],
});
