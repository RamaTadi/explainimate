import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.atomic-writes-and-staging-swap',
  title: 'Atomic writes: write to temp, then swap',
  assumes: 'SQL (Postgres for the rename example) and object storage',
  chapters: [{ slug: 'stage-check-swap', title: 'Stage, check, swap', load: () => import('./chapters/01-stage-check-swap') }],
});
