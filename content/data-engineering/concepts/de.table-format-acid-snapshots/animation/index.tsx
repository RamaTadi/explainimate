import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.table-format-acid-snapshots',
  title: 'ACID, snapshots and time travel in table formats',
  assumes: 'an open table format (Delta Lake or Apache Iceberg) over Parquet files',
  chapters: [{ slug: 'snapshots-and-commits', title: 'Snapshots and atomic commits', load: () => import('./chapters/01-snapshots-and-commits') }],
});
