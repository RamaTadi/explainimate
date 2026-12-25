import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-encryption',
  title: 'S3 encryption: SSE-S3, SSE-KMS, SSE-C',
  assumes: 'S3 buckets and AWS KMS keys',
  chapters: [{ slug: 'who-holds-the-key', title: 'Who holds the key?', load: () => import('./chapters/01-who-holds-the-key') }],
});
