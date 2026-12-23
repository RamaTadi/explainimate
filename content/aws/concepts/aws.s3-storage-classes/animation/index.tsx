import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-storage-classes',
  title: 'S3 storage classes',
  assumes: 'S3 buckets and objects; Availability Zones',
  chapters: [{ slug: 'data-cools-down', title: 'Data cools down', load: () => import('./chapters/01-data-cools-down') }],
});
