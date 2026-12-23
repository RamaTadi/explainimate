import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.spinlock-vs-mutex',
  title: 'Spinlock vs mutex',
  assumes: 'threads on a multi-core machine with a general-purpose OS',
  chapters: [{ slug: 'spin-or-sleep', title: 'Spin or sleep?', load: () => import('./chapters/01-spin-or-sleep') }],
});
