import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bit-manipulation-basics',
  title: 'Bitwise operators and common tricks (XOR, mask)',
  assumes: 'Python 3; integers written in binary',
  chapters: [{ slug: 'bits-column-by-column', title: 'Bits, column by column', load: () => import('./chapters/01-bits-column-by-column') }],
});
