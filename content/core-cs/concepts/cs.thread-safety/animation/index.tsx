import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.thread-safety',
  title: 'Thread safety and reentrancy',
  assumes: 'Python 3 threads on a general-purpose OS',
  chapters: [{ slug: 'shared-buffer', title: 'One shared buffer', load: () => import('./chapters/01-shared-buffer') }],
});
