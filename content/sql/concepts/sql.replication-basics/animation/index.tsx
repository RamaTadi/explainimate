import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.replication-basics',
  title: 'Replication: primary and replicas, read scaling',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'primary-and-replicas', title: 'Writes to the primary, reads from replicas', load: () => import('./chapters/01-primary-and-replicas') }],
});
