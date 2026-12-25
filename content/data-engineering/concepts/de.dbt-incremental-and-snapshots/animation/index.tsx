import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dbt-incremental-and-snapshots',
  title: 'dbt incremental models and snapshots',
  assumes: 'a dbt project in a SQL warehouse',
  chapters: [{ slug: 'latest-or-history', title: 'Latest state, or full history', load: () => import('./chapters/01-latest-or-history') }],
});
