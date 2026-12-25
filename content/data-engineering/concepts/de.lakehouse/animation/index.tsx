import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.lakehouse',
  title: 'Data lakehouse',
  assumes: 'general data engineering',
  chapters: [{ slug: 'warehouse-tables-on-lake-files', title: 'Warehouse tables on lake files', load: () => import('./chapters/01-warehouse-tables-on-lake-files') }],
});
