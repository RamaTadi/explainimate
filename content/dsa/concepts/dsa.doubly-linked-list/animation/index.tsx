import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.doubly-linked-list',
  title: 'Doubly linked list',
  assumes: 'Python 3; singly linked lists and pointer rewiring',
  chapters: [{ slug: 'arrows-both-ways', title: 'Arrows both ways', load: () => import('./chapters/01-arrows-both-ways') }],
});
