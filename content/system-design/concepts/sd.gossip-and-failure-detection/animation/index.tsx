import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.gossip-and-failure-detection',
  title: 'Heartbeats and failure detection',
  assumes: 'A cluster of nodes that track each other',
  chapters: [{ slug: 'heartbeats-and-gossip', title: 'Heartbeats and gossip', load: () => import('./chapters/01-heartbeats-and-gossip') }],
});
