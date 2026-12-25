import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.serverless-pattern',
  title: 'Reference design: S3 -> Lambda -> DynamoDB',
  assumes: 'S3 buckets, Lambda event sources and DynamoDB tables; Python with boto3',
  chapters: [{ slug: 'upload-to-thumbnail', title: 'From upload to thumbnail', load: () => import('./chapters/01-upload-to-thumbnail') }],
});
