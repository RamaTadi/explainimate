import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.page-table',
  title: 'Page tables and address translation',
  assumes: 'A single-level page table; addresses and page sizes are illustrative',
  chapters: [{ slug: 'split-look-up-recombine', title: 'Split, look up, recombine', load: () => import('./chapters/01-split-look-up-recombine') }],
});
