import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.s3-access-control',
  title: 'Bucket policies, ACLs, Block Public Access',
  assumes: 'S3 buckets and objects; IAM identity-based vs resource-based policies',
  chapters: [{ slug: 'through-the-gates', title: 'Through the gates', load: () => import('./chapters/01-through-the-gates') }],
});
