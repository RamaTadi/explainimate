import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.root-user',
  title: "The root user and why not to use it",
  assumes: "An AWS account with IAM users",
  chapters: [{ slug: 'master-key', title: "The master key", load: () => import('./chapters/01-master-key') }],
});
