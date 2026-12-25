import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-performance',
  title: 'Multipart upload and S3 performance',
  assumes: 'S3 buckets, objects and keys; Python 3 with boto3',
  chapters: [{ slug: 'split-send-assemble', title: 'Split, send, assemble', load: () => import('./chapters/01-split-send-assemble') }],
});
