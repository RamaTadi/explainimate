import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.route-table',
  title: 'Route tables',
  assumes: 'a VPC with subnets',
  chapters: [{ slug: 'most-specific-wins', title: 'The most specific route wins', load: () => import('./chapters/01-most-specific-wins') }],
});
