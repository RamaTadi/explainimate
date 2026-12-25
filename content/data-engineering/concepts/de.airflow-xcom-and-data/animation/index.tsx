import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.airflow-xcom-and-data',
  title: 'Passing data between tasks (XCom) and what not to do',
  assumes: 'Airflow tasks, workers and the metadata database',
  chapters: [{ slug: 'pass-the-path', title: 'Pass the path, not the data', load: () => import('./chapters/01-pass-the-path') }],
});
