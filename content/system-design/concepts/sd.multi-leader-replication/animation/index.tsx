import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.multi-leader-replication',
  title: 'Multi-leader replication',
  assumes: 'leader-follower replication across data centres',
  chapters: [{ slug: 'two-leaders-one-doc', title: 'Two leaders, one document', load: () => import('./chapters/01-two-leaders-one-doc') }],
});
