import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.bits-bytes-and-binary',
  title: 'Bits, bytes and binary numbers',
  assumes: 'Any modern computer',
  chapters: [{ slug: 'eight-switches', title: 'Eight switches make a byte', load: () => import('./chapters/01-eight-switches') }],
});
