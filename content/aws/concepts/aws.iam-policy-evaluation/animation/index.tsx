import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.iam-policy-evaluation',
  title: "How a request is evaluated (explicit deny, allow, boundaries)",
  assumes: "IAM identity, resource and trust policies",
  chapters: [{ slug: 'the-decision-path', title: "The decision path", load: () => import('./chapters/01-the-decision-path') }],
});
