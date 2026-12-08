import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.sharding-intro',
  title: 'Sharding vs partitioning vs replication',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'split-across-servers', title: 'Rows split across servers', load: () => import('./chapters/01-split-across-servers') }],
});
