import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.elasticache',
  title: 'ElastiCache (Redis, Memcached)',
  assumes: 'a relational database on RDS',
  chapters: [{ slug: 'check-the-cache-first', title: 'Check the cache first', load: () => import('./chapters/01-check-the-cache-first') }],
});
