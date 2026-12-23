import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.vpc-design',
  title: 'Multi-AZ VPC design: public, private and database tiers',
  assumes: 'subnets, route tables, NAT gateways, security groups and VPC endpoints',
  chapters: [{ slug: 'build-a-three-tier-vpc', title: 'Build a three-tier VPC', load: () => import('./chapters/01-build-a-three-tier-vpc') }],
});
