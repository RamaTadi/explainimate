import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.l4-vs-l7-load-balancing',
  title: 'Layer 4 vs layer 7 load balancing',
  assumes: 'HTTP over TCP, and a load balancer in front of servers',
  chapters: [{ slug: 'what-the-balancer-reads', title: 'What the balancer reads', load: () => import('./chapters/01-what-the-balancer-reads') }],
});
