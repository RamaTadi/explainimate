import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.virtual-memory',
  title: 'Virtual memory',
  assumes: 'A general-purpose OS with paging; sizes are illustrative',
  chapters: [{ slug: 'bigger-than-ram', title: 'A program bigger than RAM', load: () => import('./chapters/01-bigger-than-ram') }],
});
