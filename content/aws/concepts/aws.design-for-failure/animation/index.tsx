import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.design-for-failure',
  title: 'Design for failure',
  assumes: 'Basic AWS: servers, load balancers, Availability Zones',
  chapters: [{ slug: 'chaos-day', title: 'Chaos day', load: () => import('./chapters/01-chaos-day') }],
});
