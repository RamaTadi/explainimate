import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.multilevel-feedback-queue',
  title: 'Multilevel feedback queue',
  assumes: 'a single CPU; three queue levels with illustrative 2 ms, 4 ms and run-to-finish slices',
  chapters: [{ slug: 'jobs-sort-themselves', title: 'Jobs sort themselves', load: () => import('./chapters/01-jobs-sort-themselves') }],
});
