import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.read-through-write-through',
  title: 'Read-through and write-through',
  assumes: 'An app, a cache and a database, as in cache-aside',
  chapters: [{ slug: 'cache-does-the-work', title: 'The cache does the work', load: () => import('./chapters/01-cache-does-the-work') }],
});
