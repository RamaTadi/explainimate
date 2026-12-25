import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.database-ingestion',
  title: 'Ingesting from databases (snapshots, exports, read replicas)',
  assumes: 'a relational database, standard SQL',
  chapters: [{ slug: 'spare-the-primary', title: 'Spare the primary', load: () => import('./chapters/01-spare-the-primary') }],
});
