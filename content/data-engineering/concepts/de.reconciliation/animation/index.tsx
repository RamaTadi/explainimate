import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.reconciliation',
  title: 'Reconciliation: row counts, checksums, source vs target',
  assumes: 'a batch load from a database into a warehouse, SQL and a little Python',
  chapters: [{ slug: 'source-vs-target', title: 'Source vs target', load: () => import('./chapters/01-source-vs-target') }],
});
