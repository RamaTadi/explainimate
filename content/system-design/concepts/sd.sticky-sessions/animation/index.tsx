import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.sticky-sessions',
  title: 'Sticky sessions',
  assumes: 'A load balancer in front of several web servers',
  chapters: [{ slug: 'pinned-by-a-cookie', title: 'Pinned by a cookie', load: () => import('./chapters/01-pinned-by-a-cookie') }],
});
