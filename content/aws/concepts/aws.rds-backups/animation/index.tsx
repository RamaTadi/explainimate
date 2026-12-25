import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.rds-backups',
  title: 'RDS automated backups and snapshots',
  assumes: 'RDS and what a database backup is',
  chapters: [{ slug: 'back-to-any-second', title: 'Back to any second', load: () => import('./chapters/01-back-to-any-second') }],
});
