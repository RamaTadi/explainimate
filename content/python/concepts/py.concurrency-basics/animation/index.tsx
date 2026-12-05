import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.concurrency-basics',
  title: 'Concurrency vs parallelism; CPU-bound vs I/O-bound',
  assumes: 'Python 3',
  chapters: [{ slug: 'waiting-vs-working', title: 'Waiting vs working', load: () => import('./chapters/01-waiting-vs-working') }],
});
