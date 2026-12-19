import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.one-big-table-vs-star',
  title: 'Wide/flat tables vs star schema in the warehouse',
  assumes: 'a columnar data warehouse queried with SQL',
  chapters: [{ slug: 'joins-or-wide', title: 'Join at query time, or join once', load: () => import('./chapters/01-joins-or-wide') }],
});
