import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.network-failures-and-partitions',
  title: 'Network failures and partitions',
  assumes: 'A cluster of replicated nodes',
  chapters: [{ slug: 'split-in-two', title: 'Split in two', load: () => import('./chapters/01-split-in-two') }],
});
