import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.identity-vs-resource-policy',
  title: "Identity-based vs resource-based policies",
  assumes: "IAM policies (Effect, Action, Resource)",
  chapters: [{ slug: 'two-places', title: "Two places for a permission", load: () => import('./chapters/01-two-places') }],
});
