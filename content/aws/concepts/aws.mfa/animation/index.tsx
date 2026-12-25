import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.mfa',
  title: "MFA (multi-factor authentication)",
  assumes: "An AWS account with IAM users",
  chapters: [{ slug: 'second-factor', title: "The second factor", load: () => import('./chapters/01-second-factor') }],
});
