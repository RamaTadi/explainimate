import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.quickselect',
  title: 'Quickselect: kth smallest without a full sort',
  assumes: 'quick sort partitioning; Python lists',
  chapters: [{ slug: 'partition-one-side', title: 'Partition, then keep only one side', load: () => import('./chapters/01-partition-one-side') }],
});
