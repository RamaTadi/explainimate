import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.free-tier-and-accounts',
  title: 'Creating an account, free tier and billing alerts',
  assumes: 'Cloud resources are billed while they run (pay-as-you-go)',
  chapters: [{ slug: 'catch-the-bill-early', title: 'Catch the bill early', load: () => import('./chapters/01-catch-the-bill-early') }],
});
