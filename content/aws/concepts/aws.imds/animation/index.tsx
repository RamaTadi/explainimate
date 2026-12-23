import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.imds',
  title: 'Instance metadata and IMDSv2',
  assumes: 'instance profiles; HTTP methods (GET, PUT) and headers',
  chapters: [{ slug: 'token-first', title: 'Ask for a token first', load: () => import('./chapters/01-token-first') }],
});
