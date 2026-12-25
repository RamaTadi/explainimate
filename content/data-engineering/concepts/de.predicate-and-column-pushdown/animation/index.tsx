import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.predicate-and-column-pushdown',
  title: 'Column pruning and predicate pushdown',
  assumes: 'Python 3 with pandas and pyarrow',
  chapters: [{ slug: 'reading-less', title: 'Reading less', load: () => import('./chapters/01-reading-less') }],
});
