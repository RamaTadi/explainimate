import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.bloom-filter',
  title: 'Bloom filter: a tiny maybe-set',
  assumes: 'hash functions and hash sets',
  chapters: [{ slug: 'bits-that-say-maybe', title: 'Bits that say maybe', load: () => import('./chapters/01-bits-that-say-maybe') }],
});
