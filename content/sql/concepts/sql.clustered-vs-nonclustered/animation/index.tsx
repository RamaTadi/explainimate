import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.clustered-vs-nonclustered',
  title: 'Clustered vs non-clustered index',
  assumes: 'MySQL (InnoDB) and SQL Server, compared with PostgreSQL',
  chapters: [{ slug: 'rows-in-the-tree', title: 'The rows inside the tree, or a pointer to them', load: () => import('./chapters/01-rows-in-the-tree') }],
});
