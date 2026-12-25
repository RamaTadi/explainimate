import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.autoscaling',
  title: 'Autoscaling',
  assumes: 'Stateless web servers behind a load balancer',
  chapters: [{ slug: 'follow-the-traffic', title: 'Follow the traffic', load: () => import('./chapters/01-follow-the-traffic') }],
});
