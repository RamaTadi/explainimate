import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.tlb',
  title: 'TLB',
  assumes: 'A paging MMU with a single-level page table; numbers are illustrative',
  chapters: [{ slug: 'hit-skips-the-table', title: 'A hit skips the page table', load: () => import('./chapters/01-hit-skips-the-table') }],
});
