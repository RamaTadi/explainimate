import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.airflow-scheduling',
  title: 'Schedules, logical date, catchup and event triggers',
  assumes: "Airflow's scheduler and DAG runs",
  chapters: [{ slug: 'runs-on-a-calendar', title: 'Runs on a calendar', load: () => import('./chapters/01-runs-on-a-calendar') }],
});
