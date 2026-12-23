import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.permission-boundaries-scps',
  title: 'Permission boundaries and service control policies',
  assumes: 'IAM policy evaluation and AWS Organizations',
  chapters: [{ slug: 'only-the-overlap', title: 'Only the overlap is allowed', load: () => import('./chapters/01-only-the-overlap') }],
});
