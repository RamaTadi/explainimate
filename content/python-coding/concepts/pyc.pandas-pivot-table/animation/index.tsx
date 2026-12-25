import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.pandas-pivot-table',
  title: "Pivot a long sales table with pandas",
  assumes: 'Python 3 with pandas',
  chapters: [{ slug: 'rows-to-grid', title: "Pivot a long sales table with pandas", load: () => import('./chapters/01-rows-to-grid') }],
});
