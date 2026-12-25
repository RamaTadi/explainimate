import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.load-balancing',
  title: 'Load-balancing algorithms',
  assumes: 'A load balancer in front of several servers',
  chapters: [{ slug: 'ten-requests', title: 'Ten requests, three rules', load: () => import('./chapters/01-ten-requests') }],
});
