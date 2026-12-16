import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.table-formats',
  title: 'Open table formats (Delta, Iceberg, Hudi): ACID and time travel on files',
  assumes: 'general data engineering; Spark SQL for the time-travel example',
  chapters: [{ slug: 'a-log-of-which-files', title: 'A log of which files are the table', load: () => import('./chapters/01-a-log-of-which-files') }],
});
