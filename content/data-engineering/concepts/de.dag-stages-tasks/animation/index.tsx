import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dag-stages-tasks',
  title: 'Jobs, stages and tasks',
  assumes: 'Spark lazy evaluation; driver and executors',
  chapters: [{ slug: 'from-code-to-tasks', title: 'From code to tasks', load: () => import('./chapters/01-from-code-to-tasks') }],
});
