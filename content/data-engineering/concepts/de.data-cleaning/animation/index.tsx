import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-cleaning',
  title: 'Cleaning data: nulls, duplicates, types, outliers (and profiling)',
  assumes: 'Python with pandas, standard SQL',
  chapters: [{ slug: 'clean-a-table', title: 'Cleaning one dirty table', load: () => import('./chapters/01-clean-a-table') }],
});
