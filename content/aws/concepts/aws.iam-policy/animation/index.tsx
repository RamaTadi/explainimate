import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.iam-policy',
  title: "IAM policies (JSON allow/deny)",
  assumes: "An AWS account with IAM users",
  chapters: [{ slug: 'reading-a-policy', title: "Reading a policy", load: () => import('./chapters/01-reading-a-policy') }],
});
