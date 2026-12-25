import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.spark-architecture',
  title: 'Driver, executors, cluster manager (and deploy modes)',
  assumes: 'general data engineering; what Spark is',
  chapters: [{ slug: 'who-does-what', title: 'Who does what', load: () => import('./chapters/01-who-does-what') }],
});
