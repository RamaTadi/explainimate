import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.rabin-karp-rolling-hash',
  title: 'Rabin-Karp and rolling hashes',
  assumes: 'Python 3; hash functions and a sliding window',
  chapters: [{ slug: 'roll-the-hash', title: 'Roll the hash', load: () => import('./chapters/01-roll-the-hash') }],
});
