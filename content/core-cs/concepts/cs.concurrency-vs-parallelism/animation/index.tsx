import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.concurrency-vs-parallelism',
  title: 'Concurrency vs parallelism',
  assumes: 'A general-purpose OS on a multi-core CPU',
  chapters: [{ slug: 'taking-turns-vs-same-instant', title: 'Taking turns vs the same instant', load: () => import('./chapters/01-taking-turns-vs-same-instant') }],
});
