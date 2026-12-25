import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.event-vs-time-triggers',
  title: 'Time-based vs event-based triggering',
  assumes: 'Airflow schedules and sensors',
  chapters: [{ slug: 'the-late-file', title: 'The late file', load: () => import('./chapters/01-the-late-file') }],
});
