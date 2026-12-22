import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.dns-resolution',
  title: 'Recursive and iterative DNS resolution, TTL and caching',
  assumes: 'What DNS does and what an A record is',
  chapters: [{ slug: 'walk-the-tree', title: 'Walk the tree, then cache', load: () => import('./chapters/01-walk-the-tree') }],
});
