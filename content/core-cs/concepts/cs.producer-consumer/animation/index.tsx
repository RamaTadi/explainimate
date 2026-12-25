import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.producer-consumer',
  title: 'Producer-consumer problem',
  assumes: 'Python 3 threads',
  chapters: [{ slug: 'bounded-buffer', title: 'A bounded buffer with two semaphores', load: () => import('./chapters/01-bounded-buffer') }],
});
