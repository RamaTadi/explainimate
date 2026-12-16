import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-serving-layer',
  title: 'Serving data: BI tools, APIs, reverse paths',
  assumes: 'SQL basics',
  chapters: [{ slug: 'one-table-many-readers', title: 'One table, many readers', load: () => import('./chapters/01-one-table-many-readers') }],
});
