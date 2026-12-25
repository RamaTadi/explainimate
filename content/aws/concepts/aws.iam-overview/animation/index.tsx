import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.iam-overview',
  title: 'IAM: identity and access management',
  assumes: 'Every AWS action is a signed API request; access settings are your responsibility',
  chapters: [{ slug: 'two-gates', title: 'Two gates for every request', load: () => import('./chapters/01-two-gates') }],
});
