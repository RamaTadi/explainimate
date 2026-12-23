import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.vpc-peering',
  title: 'VPC peering',
  assumes: 'VPCs and route tables',
  chapters: [{ slug: 'one-link-two-vpcs', title: 'One link, exactly two VPCs', load: () => import('./chapters/01-one-link-two-vpcs') }],
});
