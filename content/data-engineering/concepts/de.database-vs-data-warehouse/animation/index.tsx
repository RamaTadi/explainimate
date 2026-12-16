import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.database-vs-data-warehouse',
  title: 'Operational database vs data warehouse',
  assumes: 'general data engineering; standard SQL',
  chapters: [{ slug: 'keep-reports-off-the-app', title: 'Keep reports off the app database', load: () => import('./chapters/01-keep-reports-off-the-app') }],
});
