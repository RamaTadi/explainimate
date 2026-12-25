import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.wal-and-durability',
  title: 'Write-ahead log: how commits survive a crash',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'log-first', title: 'Log first, data pages later', load: () => import('./chapters/01-log-first') }],
});
