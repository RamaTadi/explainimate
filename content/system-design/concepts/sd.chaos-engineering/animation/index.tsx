import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.chaos-engineering',
  title: 'Chaos engineering and game days',
  assumes: 'Redundant servers behind a load balancer, and a success-rate metric',
  chapters: [{ slug: 'break-it-on-purpose', title: 'Break it on purpose', load: () => import('./chapters/01-break-it-on-purpose') }],
});
