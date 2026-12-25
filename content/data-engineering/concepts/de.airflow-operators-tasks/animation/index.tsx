import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.airflow-operators-tasks',
  title: 'Operators, tasks, sensors and XCom',
  assumes: "Airflow's scheduler, workers and metadata database",
  chapters: [{ slug: 'template-task-instance-sensor', title: 'Template, task, instance, sensor', load: () => import('./chapters/01-template-task-instance-sensor') }],
});
