import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.outliers-two-std-dev',
  title: "Find payments more than two standard deviations from the mean",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'walkthrough', title: "Find payments more than two standard deviations from the mean", load: () => import('./chapters/01-walkthrough') }],
});
