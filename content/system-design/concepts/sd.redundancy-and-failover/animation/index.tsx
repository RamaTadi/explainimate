import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.redundancy-and-failover',
  title: 'Redundancy: active-active vs active-passive',
  assumes: 'Servers behind a load balancer',
  chapters: [{ slug: 'when-one-dies', title: 'When one dies', load: () => import('./chapters/01-when-one-dies') }],
});
