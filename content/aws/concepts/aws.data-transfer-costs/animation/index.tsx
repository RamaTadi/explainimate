import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.data-transfer-costs',
  title: 'Data transfer costs (cross-AZ, internet egress, NAT)',
  assumes: 'AWS: VPC subnets, NAT gateways, VPC endpoints',
  chapters: [{ slug: 'cost-map', title: 'The cost map', load: () => import('./chapters/01-cost-map') }],
});
