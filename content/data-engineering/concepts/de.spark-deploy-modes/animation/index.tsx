import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-deploy-modes',
  title: 'Client vs cluster mode, local mode',
  assumes: 'general data engineering; Spark driver and executors',
  chapters: [{ slug: 'where-the-driver-lives', title: 'Where the driver lives', load: () => import('./chapters/01-where-the-driver-lives') }],
});
