import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.fcfs-and-sjf',
  title: 'FCFS and shortest-job-first',
  assumes: 'a single CPU; jobs arrive together; times in illustrative milliseconds',
  chapters: [{ slug: 'same-jobs-two-orders', title: 'Same jobs, two orders', load: () => import('./chapters/01-same-jobs-two-orders') }],
});
