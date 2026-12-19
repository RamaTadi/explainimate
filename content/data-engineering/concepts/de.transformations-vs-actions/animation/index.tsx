import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.transformations-vs-actions',
  title: 'Transformations vs actions',
  assumes: 'Spark DataFrames; driver and executors',
  chapters: [{ slug: 'plan-then-run', title: 'Plan, then run', load: () => import('./chapters/01-plan-then-run') }],
});
