import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.connected-components',
  title: 'Connected components',
  assumes: 'Python 3; graph DFS with a seen set',
  chapters: [{ slug: 'paint-each-piece', title: 'Paint each piece', load: () => import('./chapters/01-paint-each-piece') }],
});
