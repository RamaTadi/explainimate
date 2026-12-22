import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.http-semantics-caching',
  title: 'HTTP caching: Cache-Control, ETag, 304',
  assumes: 'HTTP methods and status codes',
  chapters: [{ slug: 'fresh-stale-304', title: 'Fresh, stale, 304', load: () => import('./chapters/01-fresh-stale-304') }],
});
