import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.global-load-balancing',
  title: 'DNS and geographic routing',
  assumes: 'DNS lookups, and a load balancer in each data centre',
  chapters: [{ slug: 'nearest-data-centre', title: 'The nearest data centre', load: () => import('./chapters/01-nearest-data-centre') }],
});
