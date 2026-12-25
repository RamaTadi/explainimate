import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.security-services',
  title: 'GuardDuty, Inspector, Config and Security Hub',
  assumes: 'an AWS account with CloudTrail logging',
  chapters: [{ slug: 'four-lenses', title: 'Four lenses over one account', load: () => import('./chapters/01-four-lenses') }],
});
