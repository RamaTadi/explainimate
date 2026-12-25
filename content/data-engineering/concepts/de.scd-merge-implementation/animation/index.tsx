import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.scd-merge-implementation',
  title: 'Loading SCD2 incrementally with MERGE',
  assumes: 'general data engineering; SQL MERGE',
  chapters: [{ slug: 'close-then-insert', title: 'Close, then insert', load: () => import('./chapters/01-close-then-insert') }],
});
