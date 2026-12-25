import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.demand-paging-and-page-faults',
  title: 'Demand paging, page faults and thrashing',
  assumes: 'A general-purpose OS with virtual memory; numbers are illustrative',
  chapters: [{ slug: 'fault-load-retry', title: 'Fault, load, retry', load: () => import('./chapters/01-fault-load-retry') }],
});
