import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.idempotency',
  title: 'Idempotent pipelines',
  assumes: 'SQL with transactions, and a daily batch job',
  chapters: [{ slug: 'run-it-twice', title: 'Run it twice', load: () => import('./chapters/01-run-it-twice') }],
});
