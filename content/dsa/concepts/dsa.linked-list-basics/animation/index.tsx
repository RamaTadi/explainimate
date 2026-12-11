import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.linked-list-basics',
  title: 'Singly linked list: nodes and pointers',
  assumes: 'Python 3; what an array is',
  chapters: [{ slug: 'nodes-and-pointers', title: 'Nodes and pointers', load: () => import('./chapters/01-nodes-and-pointers') }],
});
