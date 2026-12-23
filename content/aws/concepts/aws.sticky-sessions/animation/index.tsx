import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.sticky-sessions',
  title: 'Sticky sessions',
  assumes: 'a load balancer with a target group of servers',
  chapters: [{ slug: 'pinned-to-one-server', title: 'Pinned to one server', load: () => import('./chapters/01-pinned-to-one-server') }],
});
