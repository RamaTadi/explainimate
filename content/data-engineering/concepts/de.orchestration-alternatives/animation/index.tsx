import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.orchestration-alternatives',
  title: 'Airflow vs Prefect/Dagster/cloud schedulers (one page)',
  assumes: 'DAGs of pipeline tasks; basic Python',
  chapters: [{ slug: 'tasks-or-tables', title: 'Tasks or tables', load: () => import('./chapters/01-tasks-or-tables') }],
});
