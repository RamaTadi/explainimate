import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.false-sharing',
  title: 'False sharing',
  assumes: 'threads on a multi-core CPU with per-core caches; code is C-style pseudocode',
  chapters: [{ slug: 'bouncing-cache-line', title: 'The bouncing cache line', load: () => import('./chapters/01-bouncing-cache-line') }],
});
