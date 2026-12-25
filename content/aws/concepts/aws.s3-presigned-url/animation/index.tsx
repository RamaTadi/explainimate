import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-presigned-url',
  title: 'Presigned URLs',
  assumes: 'private S3 buckets and Python (boto3)',
  chapters: [{ slug: 'a-link-that-expires', title: 'A link that expires', load: () => import('./chapters/01-a-link-that-expires') }],
});
