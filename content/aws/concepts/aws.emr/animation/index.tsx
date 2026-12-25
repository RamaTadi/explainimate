import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.emr',
  title: 'EMR and big-data clusters',
  assumes: 'S3 data lakes and Spark',
  chapters: [{ slug: 'transient-cluster', title: 'A cluster for one job', load: () => import('./chapters/01-transient-cluster') }],
});
