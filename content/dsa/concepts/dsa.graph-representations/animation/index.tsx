import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.graph-representations',
  title: 'Adjacency list vs adjacency matrix',
  assumes: 'Python 3; graph terms and dictionaries (hash maps)',
  chapters: [{ slug: 'two-ways-to-store', title: 'Two ways to store a graph', load: () => import('./chapters/01-two-ways-to-store') }],
});
