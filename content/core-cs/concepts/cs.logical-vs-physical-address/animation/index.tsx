import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.logical-vs-physical-address',
  title: 'Logical vs physical addresses and the MMU',
  assumes: 'A general-purpose OS; addresses and sizes are illustrative',
  chapters: [{ slug: 'the-mmu-translates', title: 'The MMU translates every address', load: () => import('./chapters/01-the-mmu-translates') }],
});
