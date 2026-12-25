import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-overview',
  title: 'S3 buckets, objects, keys and prefixes',
  assumes: 'Block vs file vs object storage; Python 3 with the boto3 library',
  chapters: [{ slug: 'whole-objects-by-key', title: 'Whole objects, found by key', load: () => import('./chapters/01-whole-objects-by-key') }],
});
