import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.asg',
  title: 'Auto Scaling groups',
  assumes: 'EC2 instances, AMIs and a load balancer',
  chapters: [{ slug: 'grow-shrink-heal', title: 'Grow, shrink, heal', load: () => import('./chapters/01-grow-shrink-heal') }],
});
