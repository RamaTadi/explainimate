import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.multi-leader-and-leaderless',
  title: 'Multi-leader and leaderless replication',
  assumes: 'leader-follower replication and replication lag',
  chapters: [{ slug: 'one-write-three-ways', title: 'One conflicting write, three topologies', load: () => import('./chapters/01-one-write-three-ways') }],
});
