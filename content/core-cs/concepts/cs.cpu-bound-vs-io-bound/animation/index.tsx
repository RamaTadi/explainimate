import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.cpu-bound-vs-io-bound',
  title: 'CPU-bound vs I/O-bound work',
  assumes: 'Python 3 on a general-purpose OS',
  chapters: [{ slug: 'computing-or-waiting', title: 'Computing or waiting', load: () => import('./chapters/01-computing-or-waiting') }],
});
