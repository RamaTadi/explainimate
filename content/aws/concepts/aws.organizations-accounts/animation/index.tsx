import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.organizations-accounts',
  title: 'Multiple accounts and AWS Organizations',
  assumes: 'An AWS account holds resources and one bill; you secure what you put in it',
  chapters: [{ slug: 'walled-rooms', title: 'Walled rooms and guardrails', load: () => import('./chapters/01-walled-rooms') }],
});
