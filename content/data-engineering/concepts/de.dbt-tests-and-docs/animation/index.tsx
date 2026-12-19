import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dbt-tests-and-docs',
  title: 'dbt tests, sources and docs',
  assumes: 'SQL and dbt models',
  chapters: [{ slug: 'tests-stop-the-run', title: 'Tests stop the run', load: () => import('./chapters/01-tests-stop-the-run') }],
});
