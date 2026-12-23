import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.vpc',
  title: 'VPC: your private network',
  assumes: 'AWS Regions and CIDR notation',
  chapters: [{ slug: 'a-private-network', title: 'A private network in a Region', load: () => import('./chapters/01-a-private-network') }],
});
