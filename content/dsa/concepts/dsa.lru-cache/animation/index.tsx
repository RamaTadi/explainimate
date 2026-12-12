import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.lru-cache',
  title: 'LRU cache: hash map plus doubly linked list',
  assumes: 'Python 3; hash maps and doubly linked lists',
  chapters: [{ slug: 'map-into-list', title: 'A map pointing into a list', load: () => import('./chapters/01-map-into-list') }],
});
