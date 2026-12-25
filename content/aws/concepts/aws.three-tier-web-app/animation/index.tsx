import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.three-tier-web-app',
  title: 'Reference design: scalable three-tier web app',
  assumes: 'Basic AWS: VPC subnets, load balancers, Auto Scaling, RDS Multi-AZ, CloudFront',
  chapters: [{ slug: 'tier-by-tier', title: 'Tier by tier', load: () => import('./chapters/01-tier-by-tier') }],
});
