import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.rds-read-replica',
  title: 'RDS read replicas',
  assumes: 'RDS and the difference between reads and writes',
  chapters: [{ slug: 'spread-the-reads', title: 'Spread the reads', load: () => import('./chapters/01-spread-the-reads') }],
});
