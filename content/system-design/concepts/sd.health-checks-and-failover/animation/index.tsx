import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.health-checks-and-failover',
  title: 'Health checks and failover',
  assumes: 'A load balancer in front of several servers',
  chapters: [{ slug: 'out-of-rotation', title: 'Out of rotation', load: () => import('./chapters/01-out-of-rotation') }],
});
