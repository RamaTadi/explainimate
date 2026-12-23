import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.least-privilege',
  title: "Least privilege",
  assumes: "IAM policies (Effect, Action, Resource)",
  chapters: [{ slug: 'shrink-the-policy', title: "Shrink the policy", load: () => import('./chapters/01-shrink-the-policy') }],
});
