import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.alb-vs-nlb',
  title: 'ALB vs NLB vs GLB',
  assumes: 'what a load balancer does on AWS',
  chapters: [{ slug: 'what-each-one-reads', title: 'What each one reads', load: () => import('./chapters/01-what-each-one-reads') }],
});
