import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.metadata-and-catalog',
  title: 'Metadata and data catalogs',
  assumes: 'a data lake or warehouse with many tables',
  chapters: [{ slug: 'which-orders-table', title: 'Which orders table?', load: () => import('./chapters/01-which-orders-table') }],
});
