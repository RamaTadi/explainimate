import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.dutch-flag-partition',
  title: 'Partitioning in one pass (Dutch national flag)',
  assumes: 'read/write pointers and in-place swaps; Python lists',
  chapters: [{ slug: 'three-regions', title: 'Three pointers, four regions', load: () => import('./chapters/01-three-regions') }],
});
