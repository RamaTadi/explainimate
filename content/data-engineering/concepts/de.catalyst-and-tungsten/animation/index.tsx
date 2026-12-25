import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.catalyst-and-tungsten',
  title: 'Catalyst optimizer and reading explain()',
  assumes: 'Apache Spark; DataFrames',
  chapters: [{ slug: 'plan-rewrite', title: 'From your code to an optimized plan', load: () => import('./chapters/01-plan-rewrite') }],
});
