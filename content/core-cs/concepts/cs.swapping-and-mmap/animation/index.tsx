import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.swapping-and-mmap',
  title: 'Swapping and memory-mapped files',
  assumes: 'a general-purpose OS with paged virtual memory; Python 3 for the mmap example',
  chapters: [{ slug: 'memory-and-disk-trade-places', title: 'Memory and disk trade places', load: () => import('./chapters/01-memory-and-disk-trade-places') }],
});
