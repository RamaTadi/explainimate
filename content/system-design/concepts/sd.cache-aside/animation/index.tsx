import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cache-aside',
  title: 'Cache-aside (lazy loading)',
  assumes: 'Python, a cache such as Redis, and a database',
  chapters: [{ slug: 'check-then-load', title: 'Check, then load', load: () => import('./chapters/01-check-then-load') }],
});
