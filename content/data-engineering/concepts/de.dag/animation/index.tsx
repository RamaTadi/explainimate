import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.dag',
  title: 'DAGs: tasks and dependencies',
  assumes: 'what an orchestrator does',
  chapters: [{ slug: 'run-order-from-arrows', title: 'Run order from arrows', load: () => import('./chapters/01-run-order-from-arrows') }],
});
