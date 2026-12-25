import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-replication',
  title: 'Cross-region and same-region replication',
  assumes: 'S3 versioning and delete markers; AWS Regions',
  chapters: [{ slug: 'a-copy-that-follows', title: 'A copy that follows', load: () => import('./chapters/01-a-copy-that-follows') }],
});
