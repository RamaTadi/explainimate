import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.compaction',
  title: 'Compaction and file sizing',
  assumes: 'A lake table in a table format such as Delta Lake or Apache Iceberg',
  chapters: [{ slug: 'bin-rewrite-commit', title: 'Bin, rewrite, commit', load: () => import('./chapters/01-bin-rewrite-commit') }],
});
