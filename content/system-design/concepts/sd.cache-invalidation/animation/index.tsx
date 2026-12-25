import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cache-invalidation',
  title: 'TTL and cache invalidation',
  assumes: 'A cache-aside cache in front of a database',
  chapters: [{ slug: 'the-stale-window', title: 'The stale window', load: () => import('./chapters/01-the-stale-window') }],
});
