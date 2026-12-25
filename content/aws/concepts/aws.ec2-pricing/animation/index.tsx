import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.ec2-pricing',
  title: 'On-Demand, Reserved, Spot, Savings Plans',
  assumes: 'what an EC2 instance is',
  chapters: [{ slug: 'three-ways-to-pay', title: 'Three ways to pay for one server', load: () => import('./chapters/01-three-ways-to-pay') }],
});
