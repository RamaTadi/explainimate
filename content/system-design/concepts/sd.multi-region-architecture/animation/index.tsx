import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.multi-region-architecture',
  title: 'Multi-region architecture',
  assumes: 'Replication, failover and DNS-based routing',
  chapters: [{ slug: 'a-region-goes-dark', title: 'A region goes dark', load: () => import('./chapters/01-a-region-goes-dark') }],
});
