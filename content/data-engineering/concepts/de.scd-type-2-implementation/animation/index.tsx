import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.scd-type-2-implementation',
  title: 'Building an SCD Type 2 dimension (validity dates, is_current)',
  assumes: 'general data engineering; SQL',
  chapters: [{ slug: 'close-and-open', title: 'Close the old row, open a new one', load: () => import('./chapters/01-close-and-open') }],
});
