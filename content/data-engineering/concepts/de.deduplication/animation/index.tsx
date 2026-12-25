import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.deduplication',
  title: 'Deduplicating records (ROW_NUMBER, keys)',
  assumes: 'SQL with window functions',
  chapters: [{ slug: 'keep-rank-one', title: 'Keep rank 1 per key', load: () => import('./chapters/01-keep-rank-one') }],
});
