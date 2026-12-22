import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.thread-basics',
  title: 'What a thread is',
  assumes: 'Python 3 threads on a general-purpose OS',
  chapters: [{ slug: 'shared-heap-own-stacks', title: 'Shared heap, own stacks', load: () => import('./chapters/01-shared-heap-own-stacks') }],
});
