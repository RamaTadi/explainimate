import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.trust-policy-assume-role',
  title: "Trust policies and assuming a role (STS)",
  assumes: "IAM roles and policies",
  chapters: [{ slug: 'cross-account-door', title: "The door into another account", load: () => import('./chapters/01-cross-account-door') }],
});
