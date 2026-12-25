import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.multi-region-architecture',
  title: 'Multi-region active-active and active-passive designs',
  assumes: 'AWS: Route 53 routing, Aurora, DynamoDB, DR strategies',
  chapters: [{ slug: 'two-regions', title: 'Two regions', load: () => import('./chapters/01-two-regions') }],
});
