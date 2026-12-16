import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-engineer-toolbox',
  title: 'The standard toolbox map (SQL, Python, Spark, Kafka, Airflow, warehouse)',
  assumes: 'no prior data engineering knowledge',
  chapters: [{ slug: 'one-job-per-tool', title: 'One job per tool', load: () => import('./chapters/01-one-job-per-tool') }],
});
