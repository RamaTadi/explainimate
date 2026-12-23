import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.lambda-in-vpc',
  title: 'Lambda in a VPC',
  assumes: 'VPC subnets, route tables and NAT gateways',
  chapters: [{ slug: 'inside-the-fence', title: 'Inside the fence', load: () => import('./chapters/01-inside-the-fence') }],
});
