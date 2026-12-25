import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-lake',
  title: 'Data lake',
  assumes: 'general data engineering; Python with pandas',
  chapters: [{ slug: 'keep-everything-raw', title: 'Keep everything, raw', load: () => import('./chapters/01-keep-everything-raw') }],
});
