import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cache-stampede-and-hot-keys',
  title: 'Cache stampede and hot keys',
  assumes: 'A cache-aside cache with TTLs in front of a database',
  chapters: [{ slug: 'when-the-hot-key-expires', title: 'When the hot key expires', load: () => import('./chapters/01-when-the-hot-key-expires') }],
});
