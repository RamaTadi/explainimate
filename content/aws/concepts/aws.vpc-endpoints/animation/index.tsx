import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.vpc-endpoints',
  title: 'VPC endpoints (gateway and interface)',
  assumes: 'a VPC with a private subnet and a NAT gateway',
  chapters: [{ slug: 'a-private-doorway', title: 'A private doorway to AWS services', load: () => import('./chapters/01-a-private-doorway') }],
});
