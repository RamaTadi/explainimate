import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.iam-role',
  title: "IAM roles and temporary credentials (incl. roles for EC2)",
  assumes: "An AWS account with IAM users and policies",
  chapters: [{ slug: 'keys-that-expire', title: "Keys that expire", load: () => import('./chapters/01-keys-that-expire') }],
});
