import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.design-batch-pipeline',
  title: 'Designing a batch pipeline end to end',
  assumes: 'SQL and a scheduler such as Airflow',
  chapters: [{ slug: 'daily-sales-pipeline', title: 'A daily sales pipeline', load: () => import('./chapters/01-daily-sales-pipeline') }],
});
