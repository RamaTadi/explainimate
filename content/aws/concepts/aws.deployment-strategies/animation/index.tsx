import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.deployment-strategies',
  title: 'Rolling, blue/green and canary deploys',
  assumes: 'EC2 Auto Scaling behind a load balancer',
  chapters: [{ slug: 'swap-behind-the-alb', title: 'Swapping what sits behind the ALB', load: () => import('./chapters/01-swap-behind-the-alb') }],
});
