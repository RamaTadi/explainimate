import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.concurrent-futures',
  title: 'ThreadPoolExecutor and ProcessPoolExecutor',
  assumes: 'Python 3',
  chapters: [{ slug: 'pool-and-futures', title: 'A pool hands back futures', load: () => import('./chapters/01-pool-and-futures') }],
});
