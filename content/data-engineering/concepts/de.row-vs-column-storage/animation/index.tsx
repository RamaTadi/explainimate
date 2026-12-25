import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.row-vs-column-storage',
  title: 'Row-oriented vs column-oriented storage',
  assumes: 'any storage system that reads data in blocks',
  chapters: [{ slug: 'one-line-on-disk', title: 'One line on disk', load: () => import('./chapters/01-one-line-on-disk') }],
});
