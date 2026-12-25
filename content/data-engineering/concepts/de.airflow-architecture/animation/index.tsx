import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.airflow-architecture',
  title: 'Airflow components: scheduler, executor, workers, metadata DB',
  assumes: 'DAGs of tasks and dependencies',
  chapters: [{ slug: 'one-task-through-airflow', title: 'One task through Airflow', load: () => import('./chapters/01-one-task-through-airflow') }],
});
