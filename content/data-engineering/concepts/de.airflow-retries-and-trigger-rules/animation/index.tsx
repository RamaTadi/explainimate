import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.airflow-retries-and-trigger-rules',
  title: 'Retries, failure handling, trigger rules',
  assumes: 'Airflow tasks and DAGs',
  chapters: [{ slug: 'when-a-task-fails', title: 'When a task fails', load: () => import('./chapters/01-when-a-task-fails') }],
});
