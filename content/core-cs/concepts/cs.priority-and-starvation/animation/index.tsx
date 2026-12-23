import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.priority-and-starvation',
  title: 'Priority scheduling, starvation, aging',
  assumes: 'a single CPU; a bigger priority number means more urgent; times in illustrative milliseconds',
  chapters: [{ slug: 'the-job-that-never-runs', title: 'The job that never runs', load: () => import('./chapters/01-the-job-that-never-runs') }],
});
