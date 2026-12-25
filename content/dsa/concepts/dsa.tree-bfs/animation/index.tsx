import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.tree-bfs',
  title: 'Level-order traversal (BFS on a tree)',
  assumes: 'Python 3; binary tree nodes and a queue (collections.deque)',
  chapters: [{ slug: 'one-level-at-a-time', title: 'One level at a time', load: () => import('./chapters/01-one-level-at-a-time') }],
});
