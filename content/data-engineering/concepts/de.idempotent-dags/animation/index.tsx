import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.idempotent-dags',
  title: 'Designing idempotent, parameterised DAGs',
  assumes: 'Airflow logical dates; basic SQL',
  chapters: [{ slug: 'rerun-the-same-day', title: 'Rerun the same day', load: () => import('./chapters/01-rerun-the-same-day') }],
});
