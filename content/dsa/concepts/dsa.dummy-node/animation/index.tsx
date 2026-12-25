import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dummy-node',
  title: 'The dummy (sentinel) head trick',
  assumes: 'Python 3; deleting a node with prev.next = prev.next.next',
  chapters: [{ slug: 'a-node-before-the-head', title: 'A node before the head', load: () => import('./chapters/01-a-node-before-the-head') }],
});
