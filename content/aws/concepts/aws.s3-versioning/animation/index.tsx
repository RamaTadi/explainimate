import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-versioning',
  title: 'S3 versioning and delete markers',
  assumes: 'S3 buckets, objects and keys; Python 3 with boto3',
  chapters: [{ slug: 'nothing-is-really-gone', title: 'Nothing is really gone', load: () => import('./chapters/01-nothing-is-really-gone') }],
});
